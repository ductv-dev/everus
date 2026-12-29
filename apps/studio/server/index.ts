import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { HTTPException } from "hono/http-exception";
import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { z } from "zod";
import { cards, catalog, type Bindings, type Env } from "./db";
import { auth, localOTP, anniversaries } from "./mail";
import { checkout, price, reconcile, webhook } from "./payment";
import {
  layoutOf,
  type Layout,
  invitationSchema,
  keySchema,
  publishErrors,
  sectionOf,
  slugSchema,
  snapshot,
  type PublicInvitation,
} from "../lib/invitation";

const app = new Hono<Bindings>();
const missing = () => new HTTPException(404, { message: "Không tìm thấy thiệp." });
app.onError((e, c) => {
  if (e instanceof HTTPException) return c.json({ error: e.message }, e.status);
  if (e instanceof z.ZodError || e instanceof SyntaxError)
    return c.json({ error: "Dữ liệu không hợp lệ." }, 400);
  console.error(e);
  return c.json({ error: "Không thể hoàn tất yêu cầu. Vui lòng thử lại." }, 500);
});

app.use("/api/*", bodyLimit({ maxSize: 4 * 1024 * 1024 }));
app.use("/api/*", async (c, next) => {
  if (
    !["GET", "HEAD"].includes(c.req.method) &&
    c.req.path !== "/api/payos" &&
    c.req.header("origin") !== c.env.APP_URL
  )
    return c.json({ error: "Nguồn truy cập không hợp lệ." }, 403);
  await next();
  c.header("Cache-Control", "private, no-store");
  c.header("X-Content-Type-Options", "nosniff");
});
app.post("/api/payos", webhook);
app.post("/api/auth/*", async (c) => {
  const allowed = [
    "/api/auth/email-otp/send-verification-otp",
    "/api/auth/sign-in/email-otp",
    "/api/auth/sign-out",
  ];
  if (!allowed.includes(c.req.path)) return c.notFound();
  // Simulate a mailbox only for reserved example.test accounts on localhost.
  let localCode: string | undefined;
  const local = localOTP(c.env) && new URL(c.req.url).hostname === "localhost";
  const res = await auth(
    c.env,
    local
      ? (code) => {
          localCode = code;
        }
      : undefined,
  ).handler(c.req.raw);
  if (res.ok && localCode) return c.json({ localCode });
  return res;
});
app.post("/api/stop/:token", async (c) => {
  await c.env.DB.prepare("UPDATE invitations SET notify=0, unsubscribe=NULL WHERE unsubscribe=?")
    .bind(c.req.param("token"))
    .run();
  return c.json({ ok: true });
});

function publicBase(env: Env) {
  if (!env.PUBLIC_URL || new URL(env.APP_URL).hostname === "localhost") return env.APP_URL + "/i";
  return env.PUBLIC_URL.replace(/\/+$/, "");
}

async function published(env: Env, slug: string) {
  const row = await env.DB.prepare("SELECT published FROM invitations WHERE slug=? AND live=1")
    .bind(slug)
    .first<{ published: string }>();
  if (!row) throw missing();
  return JSON.parse(row.published) as PublicInvitation;
}
app.get("/i/:slug", async (c) => {
  const data = await published(c.env, c.req.param("slug"));
  const page = await c.env.ASSETS.fetch(new URL("/", c.req.url));
  const title = data.first + " & " + data.second + " · Everus";
  const tags: Record<string, string> = {
    "og:url": publicBase(c.env) + "/" + encodeURIComponent(c.req.param("slug")),
    "og:title": title,
    "og:description":
      "Thiệp mời ngày " + data.events[data.primary].at.slice(0, 10).split("-").reverse().join("/"),
  };
  if (data.photos[0]) tags["og:image"] = c.env.APP_URL + "/api/media/" + data.photos[0];
  const response = new HTMLRewriter()
    .on("title", {
      element: (e) => {
        e.setInnerContent(title);
      },
    })
    .on("head", {
      element: (e) => {
        for (const [name, value] of Object.entries(tags)) {
          const escaped = value
            .replaceAll("&", "&amp;")
            .replaceAll('"', "&quot;")
            .replaceAll("<", "&lt;");
          e.append('<meta property="' + name + '" content="' + escaped + '">', { html: true });
        }
      },
    })
    .transform(page);
  response.headers.set("Cache-Control", "no-store");
  return response;
});
app.get("/api/public/:slug", async (c) => c.json(await published(c.env, c.req.param("slug"))));
app.get("/api/media/:id", async (c) => {
  const id = c.req.param("id");
  const row = await c.env.DB.prepare(
    `SELECT i.owner,i.live,i.published,m.mime FROM media m JOIN invitations i ON i.id=m.invitation WHERE m.id=?`,
  )
    .bind(id)
    .first<{ owner: string; live: number; published: string; mime: string }>();
  if (!row) throw missing();
  if (!row.live || !JSON.parse(row.published).photos.includes(id)) {
    const session = await auth(c.env).api.getSession({ headers: c.req.raw.headers });
    if (session?.user.id !== row.owner) throw missing();
  }
  const obj = await c.env.MEDIA.get(id);
  if (!obj) throw missing();
  return new Response(obj.body, { headers: { "Content-Type": row.mime } });
});

app.use("/api/*", async (c, next) => {
  const session = await auth(c.env).api.getSession({ headers: c.req.raw.headers });
  if (!session?.user.emailVerified)
    return c.json({ error: "Cần đăng nhập.", local: localOTP(c.env) }, 401);
  c.set("userId", session.user.id);
  c.set("email", session.user.email);
  c.set("admin", session.user.email.toLowerCase() === c.env.ADMIN_EMAIL?.toLowerCase());
  await next();
});
app.get("/api/studio", async (c) => {
  const db = drizzle(c.env.DB);
  const list = await db
    .select({ id: cards.id, slug: cards.slug, pro: cards.pro, live: cards.live })
    .from(cards)
    .where(eq(cards.owner, c.get("userId")))
    .orderBy(desc(cards.updated));
  const components = await db.select().from(catalog);
  const rows = await c.env.DB.prepare(
    "SELECT id,name,layout FROM templates WHERE active=1 ORDER BY created DESC",
  ).all<{ id: string; name: string; layout: string }>();
  const templates = rows.results
    .map((row) => ({ ...row, layout: JSON.parse(row.layout) as Layout }))
    .filter(
      (t) =>
        c.get("admin") ||
        t.layout.blocks.every((b) => !b.visible || components.some((p) => p.key === b.key && p.active)),
    );
  return c.json({
    email: c.get("email"),
    publicBase: publicBase(c.env),
    admin: c.get("admin"),
    list,
    components,
    templates,
    price: price(c.env),
    mail: Boolean(c.env.RESEND_API_KEY && c.env.MAIL_FROM),
  });
});

const saveSchema = z.object({ draft: invitationSchema, version: z.number().int().positive() }).strict();
app.post("/api/cards", async (c) => {
  const { slug, draft } = z
    .object({ slug: slugSchema, draft: invitationSchema })
    .strict()
    .parse(await c.req.json());
  if (["index", "404"].includes(slug))
    return c.json({ error: "Đường dẫn này dành cho hệ thống. Hãy chọn tên khác." }, 409);
  if (draft.photos.length) return c.json({ error: "Tạo thiệp trước khi thêm ảnh." }, 400);
  const row = await drizzle(c.env.DB)
    .insert(cards)
    .values({ id: crypto.randomUUID(), owner: c.get("userId"), draft, slug, updated: Date.now() })
    .onConflictDoNothing()
    .returning()
    .get();
  return row ? c.json(row, 201) : c.json({ error: "Đường dẫn đã có người chọn." }, 409);
});
app.use("/api/cards/:id/*", async (c, next) => {
  const row = await drizzle(c.env.DB)
    .select()
    .from(cards)
    .where(and(eq(cards.id, c.req.param("id")!), eq(cards.owner, c.get("userId"))))
    .get();
  if (!row) throw missing();
  c.set("card", row);
  await next();
});
app.get("/api/cards/:id/detail", (c) => c.json(c.get("card")));
app.post("/api/cards/:id/checkout", checkout);
app.post("/api/cards/:id/reconcile", reconcile);
app.post("/api/cards/:id/photo", async (c) => {
  const file = new Uint8Array(await c.req.arrayBuffer());
  // Browser re-encodes the selected image. Only accept bounded, static WebP files.
  const ascii = (offset: number) => String.fromCharCode(...file.slice(offset, offset + 4));
  if (
    file.length < 20 ||
    file.length > 3000000 ||
    ascii(0) !== "RIFF" ||
    ascii(8) !== "WEBP" ||
    !["VP8 ", "VP8L", "VP8X"].includes(ascii(12))
  )
    return c.json({ error: "Cần ảnh WebP dưới 3 MB." }, 400);
  const id = crypto.randomUUID(),
    card = c.get("card");
  const inserted = await c.env.DB.prepare(
    `INSERT INTO media SELECT ?,?,'image/webp' WHERE
    (SELECT COUNT(*) FROM media WHERE invitation=?) < ?`,
  )
    .bind(id, card.id, card.id, card.pro ? 100 : 30)
    .run();
  if (!inserted.meta.changes) return c.json({ error: "Thiệp đã đạt giới hạn lưu ảnh." }, 409);
  try {
    await c.env.MEDIA.put(id, file);
  } catch (e) {
    await c.env.DB.prepare("DELETE FROM media WHERE id=?").bind(id).run();
    throw e;
  }
  return c.json({ id });
});
app.post("/api/cards/:id/notify", async (c) => {
  const card = c.get("card"),
    { enabled } = z.object({ enabled: z.boolean() }).parse(await c.req.json());
  if (enabled && (!card.pro || !card.live || !c.env.RESEND_API_KEY || !c.env.MAIL_FROM))
    return c.json({ error: "Cần thiệp Pro đã đăng và cấu hình email." }, 403);
  return c.json(
    await drizzle(c.env.DB)
      .update(cards)
      .set({ notify: enabled, unsubscribe: enabled ? crypto.randomUUID() : null })
      .where(eq(cards.id, card.id))
      .returning({ notify: cards.notify })
      .get(),
  );
});
app.post("/api/cards/:id/:action", async (c) => {
  const action = c.req.param("action"),
    card = c.get("card");
  if (!["draft", "publish", "hide"].includes(action)) throw missing();
  const { draft, version } = saveSchema.parse(await c.req.json());
  const db = drizzle(c.env.DB);
  if (draft.photos.length) {
    const { results } = await c.env.DB.prepare("SELECT id FROM media WHERE invitation=?")
      .bind(card.id)
      .all<{ id: string }>();
    if (draft.photos.some((id) => !results.some((row) => row.id === id))) throw missing();
  }
  if (action === "publish") {
    const errors = publishErrors(
      draft,
      await db.select().from(catalog),
      card.pro,
      card.published ?? undefined,
    );
    if (errors.length) return c.json({ error: errors.join(" ") }, 403);
  }
  const row = await db
    .update(cards)
    .set({
      draft,
      version: version + 1,
      updated: Date.now(),
      ...(action === "publish" && { published: snapshot(draft), live: true }),
      ...(action === "hide" && { live: false }),
    })
    .where(and(eq(cards.id, card.id), eq(cards.version, version)))
    .returning()
    .get();
  return row ? c.json(row) : c.json({ error: "Thiệp đã thay đổi ở cửa sổ khác. Hãy tải lại." }, 409);
});

app.use("/api/admin/*", async (c, next) => {
  if (!c.get("admin")) return c.json({ error: "Chỉ dành cho quản trị viên." }, 403);
  await next();
});
app.post("/api/admin/templates", async (c) => {
  const { cardId, name } = z
    .object({ cardId: z.uuid(), name: z.string().trim().min(1).max(50) })
    .strict()
    .parse(await c.req.json());
  const card = await drizzle(c.env.DB)
    .select()
    .from(cards)
    .where(and(eq(cards.owner, c.get("userId")), eq(cards.id, cardId)))
    .get();
  if (!card) throw missing();
  const layout = layoutOf(card.draft),
    id = crypto.randomUUID(),
    db = c.env.DB;
  await db.batch([
    db
      .prepare("INSERT INTO templates(id,name,layout,created) VALUES(?,?,?,?)")
      .bind(id, name, JSON.stringify(layout), Date.now()),
    db
      .prepare("INSERT INTO audit(actor,action,created) VALUES(?,?,?)")
      .bind(c.get("userId"), "template.create " + id, Date.now()),
  ]);
  return c.json({ id, name, layout }, 201);
});
app.post("/api/admin/templates/:id/retire", async (c) => {
  const db = c.env.DB,
    id = z.uuid().parse(c.req.param("id"));
  await db.batch([
    db.prepare("UPDATE templates SET active=0 WHERE id=?").bind(id),
    db
      .prepare("INSERT INTO audit(actor,action,created) VALUES(?,?,?)")
      .bind(c.get("userId"), "template.retire " + id, Date.now()),
  ]);
  return c.json({ ok: true });
});
app.post("/api/admin/component", async (c) => {
  const data = z
    .object({
      key: keySchema,
      label: z.string().trim().min(1).max(60),
      pro: z.boolean(),
      active: z.boolean(),
    })
    .strict()
    .parse(await c.req.json());
  const db = c.env.DB;
  const [result] = await db.batch([
    db
      .prepare(
        `UPDATE components SET label=?,pro=?,active=? WHERE key=? AND
      ((?=0 AND ?=1) OR EXISTS(SELECT 1 FROM components WHERE key LIKE ? AND key<>? AND pro=0 AND active=1))`,
      )
      .bind(
        data.label,
        +data.pro,
        +data.active,
        data.key,
        +data.pro,
        +data.active,
        sectionOf(data.key) + ".%",
        data.key,
      ),
    db
      .prepare("INSERT INTO audit(actor,action,created) SELECT ?,?,? WHERE changes()>0")
      .bind(c.get("userId"), JSON.stringify(data), Date.now()),
  ]);
  if (!result.meta.changes) return c.json({ error: "Mỗi phần cần ít nhất một kiểu Free đang mở." }, 409);
  return c.json(data);
});
app.post("/api/admin/grant", async (c) => {
  const data = z
    .object({ slug: slugSchema, reason: z.string().trim().min(3).max(200) })
    .strict()
    .parse(await c.req.json());
  const db = c.env.DB;
  const [result] = await db.batch([
    db.prepare("UPDATE invitations SET pro=1 WHERE slug=? AND pro=0").bind(data.slug),
    db
      .prepare("INSERT INTO audit(actor,action,created) SELECT ?,?,? WHERE changes()>0")
      .bind(c.get("userId"), JSON.stringify(data), Date.now()),
  ]);
  return result.meta.changes
    ? c.json({ ok: true })
    : c.json({ error: "Thiệp không tồn tại hoặc đã là Pro." }, 409);
});
export default {
  fetch: app.fetch,
  scheduled(event: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(anniversaries(env, event.scheduledTime));
  },
};
