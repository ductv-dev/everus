// Run after build. Uses a fresh local Wrangler state, never calls payOS or Resend.
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { PayOS } from "@payos/node";
import { blank } from "../lib/invitation.ts";
import { loginEmail } from "../server/mail-templates.ts";

const dir = mkdtempSync(join(tmpdir(), "everus-test-"));
// Keep service bindings isolated from other running Wrangler dev sessions.
process.env.WRANGLER_REGISTRY_PATH = join(dir, "registry");
const port = "8791",
  origin = "http://localhost:" + port;
const local = ["--local", "--persist-to", dir];
const cli = "node_modules/.bin/wrangler";
const admin = "admin@example.test";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let logs = "",
  worker, home;
const landing = "http://localhost:8792";
const navigation = { headers: { "Sec-Fetch-Mode": "navigate" } };
async function call(path, cookie = "", data, status = 200) {
  const res = await fetch(origin + "/api/" + path, {
    headers: { origin, cookie, "Content-Type": "application/json" },
    ...(data !== undefined && {
      method: "POST",
      body: Buffer.isBuffer(data) ? data : JSON.stringify(data),
    }),
  });
  const payload = await res.json().catch(() => null);
  assert.equal(res.status, status, path + " " + res.status + " " + (payload?.error ?? ""));
  return { data: payload, cookie: res.headers.get("set-cookie")?.split(";")[0] };
}
async function login(email) {
  const {
    data: { localCode: otp },
  } = await call("auth/email-otp/send-verification-otp", "", { email, type: "sign-in" });
  assert.ok(otp);
  return (await call("auth/sign-in/email-otp", "", { email, otp })).cookie;
}
try {
  execFileSync(cli, ["d1", "migrations", "apply", "DB", ...local], { stdio: "pipe" });
  const testKey = randomBytes(32).toString("hex");
  const payOS = new PayOS({ clientId: "local", apiKey: "local", checksumKey: testKey });
  const vars = {
    PAYOS_API_KEY: "local",
    PAYOS_CHECKSUM_KEY: testKey,
    PAYOS_CLIENT_ID: "local",
    PRO_VND: "50000",
    APP_URL: origin,
    ADMIN_EMAIL: admin,
    LOCAL_OTP: "1",
    BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
  };
  worker = spawn(
    cli,
    [
      "dev",
      ...local,
      "--port",
      port,
      ...Object.entries(vars).flatMap(([key, val]) => ["--var", key + ":" + val]),
    ],
    { stdio: ["ignore", "pipe", "pipe"] },
  );
  worker.stdout.on("data", (line) => {
    logs += line;
  });
  worker.stderr.on("data", (line) => {
    logs += line;
  });
  for (let i = 0; i < 150 && !logs.includes("Ready on"); i++) await wait(100);
  assert.ok(logs.includes("Ready on"), "Wrangler failed to start");
  const email = loginEmail(origin, "012345");
  for (const [, src] of email.html.matchAll(/<img src="([^"]+)"/g)) {
    assert.equal(new URL(src).origin, origin);
    const image = await fetch(src);
    assert.equal(image.status, 200);
    assert.match(image.headers.get("content-type"), /^image\/png/);
  }
  home = spawn(cli, ["dev", "--config", "../home/wrangler.jsonc", "--local", "--port", "8792"], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  let homeLogs = "";
  home.stdout.on("data", line => { homeLogs += line; });
  home.stderr.on("data", line => { logs += line; });
  for (let i = 0; i < 150 && !homeLogs.includes("Ready on"); i++) await wait(100);
  assert.ok(homeLogs.includes("Ready on"), "Landing Worker failed to start");
  const homepage = await (await fetch(landing, navigation)).text();
  assert.match(homepage, /Tạo thiệp miễn phí/);
  const owner = await login("couple@example.test"),
    staff = await login(admin);
  assert.ok(owner && staff);
  const draft = blank("vuon-yeu");
  Object.assign(draft, {
    first: "Minh Anh",
    second: "Hoàng Nam",
    familyA: "Private",
    events: [{ title: "Tiệc cưới", address: "Hà Nội", at: "2027-12-18T09:00" }],
  });
  const slug = "anh-nam",
    { data: card } = await call("cards", owner, { slug, draft }, 201);
  const base = "cards/" + card.id + "/";
  await call("cards", owner, { slug: "404", draft }, 409);
  await call("cards", owner, { slug: "index", draft }, 409);
  await call(base + "detail", staff, undefined, 404);
  await call("cards", owner, { slug, draft }, 409);
  await call("admin/grant", owner, { slug, reason: "test" }, 403);
  await call("public/" + slug, "", undefined, 404);
  assert.equal((await fetch(landing + "/" + slug, navigation)).status, 404);
  assert.equal((await fetch(landing + "/api/studio", { headers: { cookie: staff } })).status, 404);
  await call("admin/templates", staff, { name: "Bản sao", cardId: card.id }, 404);
  const adminCard = await call("cards", staff, { slug: "test-template", draft }, 201);
  assert.match(adminCard.data.id, /^[0-9a-f-]{36}$/);
  const orderSql =
    "INSERT INTO orders(code,invitation,amount,link,created) VALUES(123,'" +
    adminCard.data.id +
    "',50000,'test-link',0)";
  execFileSync(cli, ["d1", "execute", "DB", ...local, "--command", orderSql], { stdio: "pipe" });
  const resultCard = async () => (await call("cards/" + adminCard.data.id + "/detail", staff)).data;
  const payment = {
    orderCode: 123,
    amount: 50000,
    description: "test",
    accountNumber: "test",
    reference: "test-ref",
    transactionDateTime: "2026-12-29 11:00:00",
    currency: "VND",
    paymentLinkId: "test-link",
    code: "00",
    desc: "ok",
  };
  const signed = async (data) => ({
    code: "00",
    success: true,
    data,
    signature: await payOS.crypto.createSignatureFromObj(data, testKey),
  });
  await call("payos", "", { ...(await signed(payment)), signature: "wrong" }, 400);
  await call("payos", "", await signed({ ...payment, amount: 1 }));
  assert.equal((await resultCard()).pro, false);
  await call("payos", "", await signed(payment));
  await call("payos", "", await signed(payment));
  assert.equal((await resultCard()).pro, true);
  assert.equal((await call(base + "detail", owner)).data.pro, false);
  const template = (
    await call("admin/templates", staff, { name: "Hoa hồng", cardId: adminCard.data.id }, 201)
  ).data;
  const all = (await call("studio", owner)).data.templates;
  assert.equal(all.length, 1);
  assert.deepEqual(Object.keys(all[0].layout).sort(), ["blocks", "theme", "version"]);
  await call("admin/templates/" + template.id + "/retire", staff, {});
  assert.equal((await call("studio", owner)).data.templates.length, 0);
  const photo = readFileSync("../home/public/images/vuon-yeu.webp");
  const {
    data: { id },
  } = await call(base + "photo", owner, photo);
  await call("media/" + id, "", undefined, 404);
  draft.photos = [id];
  await call(base + "publish", owner, { draft, version: 1 });
  const live = (await call("public/" + slug)).data;
  assert.equal(live.first, draft.first);
  assert.equal(live.familyA, undefined);
  assert.equal((await fetch(origin + "/api/media/" + id)).status, 200);
  const page = await fetch(origin + "/i/" + slug);
  assert.match(await page.text(), /og:title/);
  const guest = await fetch(landing + "/" + slug, navigation);
  assert.equal(guest.status, 200);
  const html = await guest.text();
  assert.match(html, /og:title/);
  const scripts = [...html.matchAll(/<script src="(\/_next\/static\/[^"]+)"/g)];
  assert.ok(scripts.length > 0);
  for (const [, path] of scripts) assert.equal((await fetch(landing + path)).status, 200);
  assert.equal((await fetch(landing + "/api/media/" + id)).status, 200);
  assert.deepEqual(await (await fetch(landing + "/api/public/" + slug)).json(), live);
  draft.first = "New name";
  draft.blocks[0].key = "intro.envelope";
  await call(base + "publish", owner, { draft, version: 2 }, 403);
  await call(base + "draft", owner, { draft, version: 2 });
  await call(base + "draft", owner, { draft, version: 2 }, 409);
  assert.equal((await call("public/" + slug)).data.first, "Minh Anh");
  const policy = { key: "intro.envelope", label: "Phong bì", active: true, pro: false };
  await call("admin/component", staff, policy);
  await call(base + "publish", owner, { draft, version: 3 });
  await call("admin/component", staff, { ...policy, pro: true });
  await call(base + "publish", owner, { draft, version: 4 });
  draft.blocks[1].key = "hero.arch";
  await call(base + "publish", owner, { draft, version: 5 }, 403);
  await call("admin/grant", staff, { slug, reason: "test" });
  await call(base + "publish", owner, { draft, version: 5 });
  await call(base + "hide", owner, { draft, version: 6 });
  assert.equal((await fetch(landing + "/" + slug, navigation)).status, 404);
  assert.equal((await fetch(landing + "/api/media/" + id, {headers:{cookie:owner}})).status, 404);
  await call("public/" + slug, "", undefined, 404);
  await call("media/" + id, "", undefined, 404);
  console.log(
    "Passed local D1/R2, auth, private photos, admin, signed payOS fixtures and duplicates, templates, revisions, hide and link preview.",
  );
  if (process.env.EVERUS_BROWSER_TEST) {
    const { check } = await import(process.env.EVERUS_BROWSER_TEST);
    await check({ origin, owner, staff, card });
  }
} catch (e) {
  console.error(
    logs
      .replace(/\d{6}/g, "******")
      .split("\n")
      .filter(
        (l) =>
          l.includes("ERROR") || l.includes("Error:") || l.includes("POST /") || l.includes("GET /"),
      )
      .slice(-12)
      .join("\n"),
  );
  throw e;
} finally {
  for (const proc of [home, worker]) {
    if (proc && proc.exitCode === null) {
      proc.kill();
      await once(proc, "exit");
    }
  }
  rmSync(dir, { recursive: true, force: true });
}
