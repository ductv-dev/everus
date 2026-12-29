import { useEffect, useState } from "react";
import {
  type Invitation,
  type Key,
  type Theme,
  themes,
  sectionOf,
  sections,
  publishErrors,
} from "../lib/invitation";
import { api, webp, type Card, type Studio } from "./api";
import { Preview } from "./preview";

export function Editor({ initial, studio }: { initial: Card; studio: Studio }) {
  const [card, setCard] = useState(initial),
    [d, set] = useState(initial.draft);
  const [message, report] = useState(""),
    [busy, lock] = useState(false),
    [tab, select] = useState(new URLSearchParams(location.search).has("orderCode") ? "Gói" : "Nội dung");
  const dirty = d !== card.draft;
  const [templateName, nameTemplate] = useState("");
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const url = studio.publicBase + "/" + card.slug;
  const endpoint = "cards/" + card.id + "/";
  const errors = publishErrors(d, studio.components, card.pro, card.published ?? undefined);
  const change = (data: Partial<Invitation>) => {
    report("");
    set({ ...d, ...data });
  };
  async function run(task: () => Promise<void>) {
    lock(true);
    report("");
    try {
      await task();
    } catch (e) {
      report((e as Error).message);
    } finally {
      lock(false);
    }
  }
  async function save(action: string) {
    const result = await api<Card>(endpoint + action, { draft: d, version: card.version });
    setCard(result);
    set(result.draft);
    report(
      action === "publish"
        ? "Đã xuất bản thiệp."
        : action === "hide"
          ? "Đã ẩn thiệp."
          : "Đã lưu bản nháp.",
    );
  }
  function updateEvent(i: number, patch: Partial<Invitation["events"][number]>) {
    change({ events: d.events.map((e, n) => (n === i ? { ...e, ...patch } : e)) });
  }
  function updateBlock(i: number, patch: Partial<Invitation["blocks"][number]>) {
    change({ blocks: d.blocks.map((b, n) => (n === i ? { ...b, ...patch } : b)) });
  }
  function move(i: number, direction: number) {
    const blocks = d.blocks.slice();
    blocks.splice(i + direction, 0, ...blocks.splice(i, 1));
    change({ blocks });
  }
  const textField = (field: "first" | "second" | "familyA" | "familyB", label: string) => (
    <label>
      {label}
      <input value={d[field]} maxLength={100} onChange={(e) => change({ [field]: e.target.value })} />
    </label>
  );
  return (
    <div className="editor" id="editor">
      <div className="panel">
        <small>
          {card.pro ? "Pro" : "Free"} · {card.live ? "Đã đăng" : "Chưa công khai"}
          {dirty ? " · Chưa lưu" : ""}
        </small>
        <h2>{card.slug}</h2>
        {card.live && (
          <div className="actions">
            <a href={url} target="_blank" rel="noreferrer">
              {url.replace(/^https?:\/\//, "")} ↗
            </a>
            <button
              onClick={() =>
                run(async () => {
                  await navigator.clipboard.writeText(url);
                  report("Đã sao chép link.");
                })
              }
            >
              Sao chép link
            </button>
            <button disabled={busy} onClick={() => run(() => save("hide"))}>
              Ẩn thiệp
            </button>
          </div>
        )}
        <a href="#preview" className="preview-jump">
          Xem trước ↓
        </a>
        <div className="tabs">
          {["Nội dung", "Bố cục", "Ảnh", "Gói"].map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => select(t)}>
              {t}
            </button>
          ))}
        </div>
        <fieldset disabled={busy}>
          {tab === "Nội dung" && (
            <>
              <div className="pair">
                {textField("first", "Tên cô dâu")}
                {textField("second", "Tên chú rể")}
              </div>
              <label>
                Lời mời
                <textarea
                  rows={3}
                  value={d.note}
                  maxLength={600}
                  onChange={(e) => change({ note: e.target.value })}
                />
              </label>
              <div className="pair">
                {textField("familyA", "Nhà gái")}
                {textField("familyB", "Nhà trai")}
              </div>
              <h3>Lịch cưới · giờ Việt Nam</h3>
              {d.events.map((e, i) => (
                <div className="ceremony" key={i}>
                  <label>
                    Tên buổi lễ
                    <input
                      maxLength={100}
                      value={e.title}
                      onChange={(ev) => updateEvent(i, { title: ev.target.value })}
                    />
                  </label>
                  <label>
                    Ngày và giờ
                    <input
                      type="datetime-local"
                      value={e.at}
                      onChange={(ev) => updateEvent(i, { at: ev.target.value })}
                    />
                  </label>
                  <label>
                    Địa chỉ Google Maps
                    <input
                      value={e.address}
                      maxLength={250}
                      onChange={(ev) => updateEvent(i, { address: ev.target.value })}
                    />
                  </label>
                  <div className="actions">
                    <label className="check">
                      <input
                        type="radio"
                        name="main"
                        checked={i === d.primary}
                        onChange={() => change({ primary: i })}
                      />
                      Mốc đếm ngày cưới
                    </label>
                    {d.events.length > 1 && (
                      <button
                        disabled={d.primary === i}
                        onClick={() =>
                          change({
                            events: d.events.filter((_, n) => n !== i),
                            primary: d.primary > i ? d.primary - 1 : d.primary,
                          })
                        }
                      >
                        Xóa buổi lễ
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {d.events.length < 6 && (
                <button
                  onClick={() => change({ events: [...d.events, { title: "", at: "", address: "" }] })}
                >
                  + Thêm buổi lễ
                </button>
              )}
            </>
          )}
          {tab === "Bố cục" && (
            <>
              <label>
                Phong cách
                <select value={d.theme} onChange={(e) => change({ theme: e.target.value as Theme })}>
                  {Object.entries(themes).map(([k, t]) => (
                    <option key={k} value={k}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              {d.blocks.map((block, i) => {
                const slot = sectionOf(block.key);
                return (
                  <div key={slot} className="block">
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={block.visible}
                        disabled={slot === "event" || slot === "hero"}
                        onChange={(e) => updateBlock(i, { visible: e.target.checked })}
                      />
                      {sections[slot]}
                    </label>
                    <select
                      aria-label={"Kiểu " + sections[slot]}
                      value={block.key}
                      onChange={(e) => updateBlock(i, { key: e.target.value as Key })}
                    >
                      {studio.components
                        .filter(
                          (p) =>
                            sectionOf(p.key) === slot &&
                            (p.active ||
                              p.key === block.key ||
                              card.published?.blocks.some((b) => b.key === p.key)),
                        )
                        .map((p) => (
                          <option key={p.key} value={p.key}>
                            {p.label}
                            {p.pro ? " · Pro" : ""}
                          </option>
                        ))}
                    </select>
                    <button
                      aria-label={"Đưa " + sections[slot] + " lên"}
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                    >
                      ↑
                    </button>
                    <button
                      aria-label={"Đưa " + sections[slot] + " xuống"}
                      disabled={i === d.blocks.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      ↓
                    </button>
                  </div>
                );
              })}
              {studio.admin && (
                <details>
                  <summary>Lưu bố cục thành mẫu chung</summary>
                  <p>
                    Chỉ chia sẻ phong cách và bố cục. Ảnh, lời mời và thông tin gia đình được giữ riêng.
                  </p>
                  <label>
                    Tên mẫu
                    <input
                      value={templateName}
                      maxLength={50}
                      onChange={(e) => nameTemplate(e.target.value)}
                    />
                  </label>
                  <button
                    disabled={!templateName.trim()}
                    onClick={() =>
                      run(async () => {
                        if (dirty) await save("draft");
                        await api("admin/templates", { cardId: card.id, name: templateName });
                        nameTemplate("");
                        report("Đã thêm mẫu vào bộ sưu tập.");
                      })
                    }
                  >
                    Tạo mẫu chung
                  </button>
                </details>
              )}
            </>
          )}
          {tab === "Ảnh" && (
            <>
              <label>
                Thêm ảnh cưới · {d.photos.length}/20
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  disabled={d.photos.length >= 20}
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = "";
                    void run(async () => {
                      if (files.length + d.photos.length > 20) throw Error("Mỗi thiệp tối đa 20 ảnh.");
                      const photos = d.photos.slice();
                      for (const file of files) {
                        const photo = await api<{ id: string }>(endpoint + "photo", await webp(file));
                        photos.push(photo.id);
                        change({ photos: photos.slice() });
                      }
                    });
                  }}
                />
              </label>
              <p>Ảnh đầu tiên là ảnh bìa. Bật Album trong Bố cục để khách xem các ảnh còn lại.</p>
              {d.photos.map((id, i) => (
                <div className="actions photo" key={id}>
                  <img src={"/api/media/" + id} alt={"Ảnh " + (i + 1)} />
                  {i === 0 ? (
                    "Ảnh bìa"
                  ) : (
                    <button
                      onClick={() => change({ photos: [id, ...d.photos.filter((p) => p !== id)] })}
                    >
                      Đặt làm bìa
                    </button>
                  )}
                  <button onClick={() => change({ photos: d.photos.filter((p) => p !== id) })}>
                    Gỡ
                  </button>
                </div>
              ))}
            </>
          )}
          {tab === "Gói" && (
            <>
              <h3>{card.pro ? "Thiệp Pro" : "Nâng cấp thiệp này"}</h3>
              <p>
                Pro mở tất cả kiểu hiển thị cao cấp cho riêng thiệp này. Bạn có thể xem thử và lưu nháp
                trước khi mua.
              </p>
              {!card.pro &&
                (studio.price ? (
                  <button
                    onClick={() =>
                      run(async () => {
                        if (dirty) {
                          await save("draft");
                        }
                        const { checkout } = await api<{ checkout: string }>(endpoint + "checkout", {});
                        location.assign(checkout);
                      })
                    }
                  >
                    Thanh toán {studio.price.toLocaleString("vi-VN")} đ qua payOS
                  </button>
                ) : (
                  <p>Thanh toán trực tuyến chưa mở.</p>
                ))}
              {!card.pro && studio.price && (
                <button
                  onClick={() =>
                    run(async () => {
                      const status = await api<{ pro: boolean }>(endpoint + "reconcile", {});
                      setCard({ ...card, pro: status.pro });
                      report(status.pro ? "Thiệp đã lên Pro." : "Chưa ghi nhận giao dịch thành công.");
                    })
                  }
                >
                  Kiểm tra thanh toán
                </button>
              )}
              {card.pro && (
                <>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={card.notify}
                      disabled={!card.notify && (!card.live || !studio.mail)}
                      onChange={(e) => {
                        const enabled = e.target.checked;
                        void run(async () => {
                          const result = await api<{ notify: boolean }>(endpoint + "notify", {
                            enabled,
                          });
                          setCard({ ...card, notify: result.notify });
                        });
                      }}
                    />
                    Nhận email kỷ niệm vào 8 giờ sáng hằng năm
                  </label>
                  <p>
                    {!studio.mail
                      ? "Dịch vụ email chưa được cấu hình."
                      : !card.live
                        ? "Đăng thiệp để bật email."
                        : "Gửi tới " +
                          studio.email +
                          ". Với lễ 29/2, thư sẽ đến vào 28/2 trong năm thường."}
                  </p>
                </>
              )}
            </>
          )}
        </fieldset>
        <div className="publish">
          <p role="status">{message || (busy ? "Đang xử lý…" : errors[0])}</p>
          <button disabled={busy} onClick={() => run(() => save("draft"))}>
            Lưu nháp
          </button>
          <button
            className="primary"
            disabled={busy || errors.length > 0}
            onClick={() => run(() => save("publish"))}
          >
            Xuất bản ↗
          </button>
        </div>
      </div>
      <aside id="preview">
        <small>Xem trước · Điện thoại</small>
        <div className="device">
          <Preview data={d} />
        </div>
        <a className="preview-jump" href="#editor">
          Quay lại chỉnh sửa ↑
        </a>
      </aside>
    </div>
  );
}
