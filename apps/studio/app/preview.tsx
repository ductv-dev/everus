import { useEffect, useState } from "react";
import garden from "../../home/public/images/vuon-yeu.webp";
import red from "../../home/public/images/song-hy.webp";
import white from "../../home/public/images/loi-the.webp";
import { counter, sectionOf, type PublicInvitation, type Key } from "../lib/invitation";

export const covers = { "vuon-yeu": garden.src, "song-hy": red.src, "loi-the": white.src };
const date = (at: string) => (at ? at.slice(0, 10).split("-").reverse().join(" · ") : "Ngày cưới");
function Countdown({ at }: { at: string }) {
  const [now, set] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const result = counter(at, now);
  return (
    <>
      <small>{result.label}</small>
      <strong>{result.value}</strong>
    </>
  );
}
function Envelope({ note }: { note: string }) {
  const [open, set] = useState(false);
  return (
    <button
      className={"envelope " + (open ? "opened" : "")}
      onClick={() => set(!open)}
      aria-expanded={open}
    >
      {open ? (
        note || "Trân trọng kính mời"
      ) : (
        <>
          <span>♡</span>Chạm để mở thư
        </>
      )}
    </button>
  );
}
export function Preview({ data: d }: { data: PublicInvitation }) {
  const photo = d.photos.length ? "/api/media/" + d.photos[0] : covers[d.theme];
  const primary = d.events[d.primary];
  function render(key: Key) {
    switch (sectionOf(key)) {
      case "hero":
        return (
          <>
            <img className="portrait" src={photo} alt="Ảnh cưới" />
            <h1>
              {d.first || "Minh Anh"} <em>&amp;</em> {d.second || "Hoàng Nam"}
            </h1>
            <small>{date(primary.at)}</small>
          </>
        );
      case "intro":
        return key === "intro.envelope" ? (
          <Envelope note={d.note || ""} />
        ) : (
          <p>{d.note || "Trân trọng kính mời"}</p>
        );
      case "family":
        return (
          <>
            <div>
              <small>Gia đình {d.first}</small>
              <p>{d.familyA}</p>
            </div>
            <div>
              <small>Gia đình {d.second}</small>
              <p>{d.familyB}</p>
            </div>
          </>
        );
      case "event":
        return d.events.map((e, i) => (
          <div key={i}>
            <h2>{e.title}</h2>
            <small>
              {e.at.slice(11)} · {date(e.at)}
            </small>
            <p>{e.address}</p>
          </div>
        ));
      case "map":
        return d.events.map((e, i) => (
          <div key={i}>
            {key === "map.card" && (
              <>
                <h2>{e.title}</h2>
                <p>{e.address}</p>
              </>
            )}
            <a
              href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(e.address)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chỉ đường {key === "map.link" ? e.title : ""} ↗
            </a>
          </div>
        ));
      case "gallery":
        return d.photos.length
          ? d.photos.map((id, i) => (
              <img key={id} src={"/api/media/" + id} loading="lazy" alt={"Ảnh cưới " + (i + 1)} />
            ))
          : "Thêm ảnh để xem album";
      case "counter":
        return <Countdown at={primary.at} />;
    }
  }
  return (
    <article className={"invitation " + d.theme}>
      {d.blocks
        .filter((b) => b.visible)
        .map(({ key }) => (
          <section className={key.replace(".", " ")} key={key}>
            {render(key)}
          </section>
        ))}
      <div className="signature">Everus ♡</div>
    </article>
  );
}
