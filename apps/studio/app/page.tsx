"use client";
import { useEffect, useState } from "react";
import {
  blank,
  freeLayout,
  type Policy,
  type PublicInvitation,
  type Theme,
  themes,
  sections,
  sectionOf,
  keys,
} from "../lib/invitation";
import { api, ApiError, type Card, type Studio } from "./api";
import { covers, Preview } from "./preview";
import { Editor } from "./editor";
import bride from "../../home/public/images/ngay-cuoi.webp";

function Logo() {
  return (
    <a href="/" className="logo">
      Everus<sup>♡</sup>
    </a>
  );
}

function Login({ local }: { local: boolean }) {
  const [email, setEmail] = useState(""),
    [otp, setOTP] = useState(""),
    [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function submit() {
    setBusy(true);
    setMessage("");
    try {
      if (sent) {
        await api("auth/sign-in/email-otp", { email, otp });
        location.reload();
      } else {
        const result = await api<{ localCode?: string }>("auth/email-otp/send-verification-otp", {
          email,
          type: "sign-in",
        });
        if (local && result.localCode) setOTP(result.localCode);
        setSent(true);
      }
    } catch (e) {
      setMessage(
        e instanceof ApiError && e.status === 429
          ? "Bạn đã thử nhiều lần. Hãy chờ một phút."
          : sent
            ? "Mã chưa đúng hoặc đã hết hạn."
            : "Chưa gửi được mã. Vui lòng kiểm tra lại email và cấu hình gửi thư.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login">
      <img src={bride.src} alt="Cô dâu trong ngày cưới" />
      <div>
        <Logo />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <small>Không gian thiết kế</small>
          <h1>
            {sent ? (
              "Nhập mã xác nhận"
            ) : (
              <>
                Tự tay viết
                <br />
                <em>lời mời của bạn</em>
              </>
            )}
          </h1>
          {sent ? (
            <label>
              Mã 6 số cho {email}
              <input
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                autoFocus
                value={otp}
                onChange={(e) => setOTP(e.target.value)}
              />
            </label>
          ) : (
            <label>
              Email của bạn
              <input
                type="email"
                autoComplete="email"
                placeholder="ban@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
          )}
          {message && <p role="alert">{message}</p>}
          <button disabled={busy} className="primary">
            {busy ? "Đang xử lý…" : sent ? "Đăng nhập →" : "Nhận mã đăng nhập →"}
          </button>
          {sent && (
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setOTP("");
                setMessage("");
              }}
            >
              Đổi email hoặc gửi lại mã
            </button>
          )}
          <p>
            {local
              ? "Bản local · Dùng admin@example.test để thử quản trị. Mã tự điền cho địa chỉ @example.test, các email khác xem mã trong terminal."
              : "Dùng email để đăng nhập hoặc tạo tài khoản mới."}
          </p>
        </form>
      </div>
    </main>
  );
}

function Admin({ studio }: { studio: Studio }) {
  const [templates, setTemplates] = useState(studio.templates);
  const [list, set] = useState(studio.components),
    [msg, report] = useState("");
  function change(row: Policy) {
    set(list.map((p) => (p.key === row.key ? row : p)));
  }
  return (
    <section className="admin">
      <small>Superadmin</small>
      <h1>Thư viện component</h1>
      <form
        className="actions"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await api("admin/grant", Object.fromEntries(new FormData(e.currentTarget)));
            report("Đã cấp Pro cho thiệp.");
          } catch (e) {
            report((e as Error).message);
          }
        }}
      >
        <label>
          Đường dẫn thiệp
          <input name="slug" placeholder="minh-anh-hoang-nam" required />
        </label>
        <label>
          Lý do cấp Pro
          <input name="reason" required minLength={3} />
        </label>
        <button className="primary">Cấp Pro</button>
      </form>
      <p role="status" className="notice">
        {msg}
      </p>
      {templates.length > 0 && (
        <>
          <h3>Mẫu chung</h3>
          {templates.map((t) => (
            <div key={t.id} className="listing">
              {t.name}
              <button
                onClick={async () => {
                  try {
                    await api("admin/templates/" + t.id + "/retire", {});
                    setTemplates(templates.filter((row) => row.id !== t.id));
                    report("Đã ẩn mẫu. Các thiệp cũ vẫn giữ bố cục.");
                  } catch (e) {
                    report((e as Error).message);
                  }
                }}
              >
                Ẩn mẫu
              </button>
            </div>
          ))}
        </>
      )}
      <h3>Quyền theo kiểu hiển thị</h3>
      {keys.map((key) => {
        const p = list.find((x) => x.key === key)!;
        return (
          <div className="policy" key={p.key}>
            <label>
              {sections[sectionOf(p.key)]} · {p.key}
              <input
                maxLength={60}
                value={p.label}
                onChange={(e) => change({ ...p, label: e.target.value })}
              />
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={p.pro}
                onChange={(e) => change({ ...p, pro: e.target.checked })}
              />
              Pro
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={p.active}
                onChange={(e) => change({ ...p, active: e.target.checked })}
              />
              Đang mở
            </label>
            <button
              onClick={async () => {
                try {
                  await api("admin/component", p);
                  report("Đã lưu " + p.label);
                } catch (e) {
                  report((e as Error).message);
                }
              }}
            >
              Lưu
            </button>
          </div>
        );
      })}
    </section>
  );
}

function Dashboard({ studio }: { studio: Studio }) {
  const [current, select] = useState(() => {
    const theme = new URLSearchParams(location.search).get("theme");
    return theme && Object.hasOwn(themes, theme) ? theme : "vuon-yeu";
  }),
    [message, report] = useState("");
  const choices = [
    ...(Object.keys(themes) as Theme[]).map((theme) => ({
      id: theme,
      name: themes[theme],
      layout: freeLayout(theme, studio.components),
    })),
    ...studio.templates,
  ];
  const layout = choices.find((t) => t.id === current)!.layout;
  return (
    <section className="dashboard">
      {studio.list.length > 0 && (
        <>
          <h2>Thiệp của tôi</h2>
          {studio.list.map((i) => (
            <div className="listing" key={i.id}>
              <a href={"/?edit=" + i.id}>{i.slug} ↗</a>
              <span>
                {i.pro ? "Pro" : "Free"} · {i.live ? "Đã đăng" : "Bản nháp"}
              </span>
            </div>
          ))}
        </>
      )}
      <small>Bộ sưu tập Everus</small>
      <h1>
        Chọn một <em>phong cách</em>
      </h1>
      <div className="themes">
        {choices.map((t) => (
          <button key={t.id} aria-pressed={current === t.id} onClick={() => select(t.id)}>
            <img src={covers[t.layout.theme]} alt="" />
            {t.name}
            {t.layout.blocks.some(
              (b) => b.visible && studio.components.some((p) => p.key === b.key && p.pro),
            )
              ? " · Pro"
              : ""}{" "}
            {t.id === current ? "✓" : ""}
          </button>
        ))}
      </div>
      <form
        className="actions"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            const slug = new FormData(e.currentTarget).get("slug");
            const row = await api<Card>("cards", { slug, draft: { ...blank(layout.theme), ...layout } });
            location.assign("/?edit=" + row.id);
          } catch (e) {
            report((e as Error).message);
          }
        }}
      >
        <label>
          Đường dẫn cố định · {studio.publicBase}/
          <input
            name="slug"
            required
            minLength={3}
            maxLength={64}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            placeholder="minh-anh-hoang-nam"
          />
        </label>
        <button className="primary">Tạo thiệp →</button>
      </form>
      {message && <p role="alert">{message}</p>}
    </section>
  );
}

export default function Page() {
  const [studio, set] = useState<Studio>(),
    [card, open] = useState<Card>(),
    [publicData, show] = useState<PublicInvitation>();
  const [state, mode] = useState("loading"),
    [message, report] = useState("Đang mở Everus…");
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    async function start() {
      const guest = /^\/(?:i\/)?([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/.exec(location.pathname);
      if (guest) {
        const data = await api<PublicInvitation>("public/" + guest[1]);
        document.title = data.first + " & " + data.second + " · Everus";
        show(data);
        return;
      }
      if (query.has("stop")) {
        mode("stop");
        return;
      }
      const data = await api<Studio>("studio");
      if (query.has("edit"))
        open(await api<Card>("cards/" + encodeURIComponent(query.get("edit")!) + "/detail"));
      set(data);
      mode(data.admin && query.has("admin") ? "admin" : "ready");
    }
    start().catch((e) => {
      if (e.status === 401) mode(e.local ? "local" : "login");
      else report(e.message);
    });
  }, []);
  if (publicData)
    return (
      <main className="guest">
        <Preview data={publicData} />
      </main>
    );
  if (state === "stop")
    return (
      <main className="center">
        <button
          onClick={async () => {
            try {
              await api(
                "stop/" + encodeURIComponent(new URLSearchParams(location.search).get("stop")!),
                {},
              );
              report("Đã hủy nhận thư kỷ niệm.");
            } catch {
              report("Chưa hủy được thư. Hãy thử lại.");
            }
            mode("done");
          }}
        >
          Xác nhận hủy nhận thư kỷ niệm
        </button>
      </main>
    );
  if (state === "local" || state === "login") return <Login local={state === "local"} />;
  if (!studio)
    return (
      <main className="center">
        <Logo />
        <p>{message}</p>
      </main>
    );
  return (
    <>
      <header>
        <Logo />
        <nav>
          <a href="/">Thiệp của tôi</a>
          {studio.admin && <a href="/?admin">Quản trị</a>}
          <button
            onClick={async () => {
              await api("auth/sign-out", {});
              location.assign("/");
            }}
          >
            Đăng xuất
          </button>
        </nav>
      </header>
      <main className="workspace">
        {card ? (
          <Editor initial={card} studio={studio} />
        ) : state === "admin" ? (
          <Admin studio={studio} />
        ) : (
          <Dashboard studio={studio} />
        )}
      </main>
    </>
  );
}
