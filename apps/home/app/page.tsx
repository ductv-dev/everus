import { BetelArt } from "@/components/betel-art";
import { contact, site } from "@/lib/site";

const nav = [
  { href: "#ten-goi", label: "Tên gọi" },
  { href: "#thiep", label: "Trong thiệp" },
  { href: "#cach-lam", label: "Cách làm" },
];

const features = [
  { title: "Ngày giờ và địa điểm", text: "Lễ gia tiên, lễ cưới, tiệc nhà trai, tiệc nhà gái. Khách bấm một cái là mở bản đồ chỉ đường." },
  { title: "Chuyện của hai bạn", text: "Gặp nhau thế nào, cầu hôn ra sao, kể bằng lời của chính hai bạn." },
  { title: "Album ảnh cưới", text: "Ảnh cưới và ảnh đời thường, xem vừa vặn trên điện thoại." },
  { title: "Xác nhận tham dự", text: "Khách báo có đến hay không ngay trong thiệp, hai nhà dễ sắp bàn." },
  { title: "Sổ lời chúc", text: "Bạn bè ở xa vẫn để lại được lời chúc cho hai bạn." },
];

const steps = [
  { title: "Kể cho Everus nghe", text: "Hai bạn gửi tên, ngày cưới, địa điểm, ảnh và phong cách mình thích." },
  { title: "Xem và chỉnh thiệp", text: "Everus dựng bản đầu tiên, hai bạn xem trên điện thoại rồi góp ý." },
  { title: "Gửi link đi mời", text: `Thiệp có địa chỉ riêng dạng ten-hai-ban.${site.domain}, gửi qua Zalo hay Messenger đều được.` },
];

const contactLinks = [
  contact.zalo && { href: `https://zalo.me/${contact.zalo}`, label: "Nhắn Zalo" },
  contact.facebook && { href: contact.facebook, label: "Nhắn Facebook" },
].filter((link) => !!link);

const wrap = "mx-auto w-full max-w-[1240px] px-5 md:px-10";

export default function HomePage() {
  return (
    <>
      <header className="bg-paper">
        <div className={`${wrap} flex h-18 items-center justify-between`}>
          <a href="#" className="py-2 font-display text-3xl text-son">{site.name}</a>
          <nav aria-label="Chính" className="flex items-center gap-7">
            {nav.map((item) => (
              <a key={item.href} href={item.href} className="hidden py-3 underline-offset-4 hover:underline md:block">{item.label}</a>
            ))}
            <a href="#lien-he" className="py-3 font-semibold underline-offset-4 hover:underline">Liên hệ</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="overflow-hidden">
          <div className={`${wrap} grid md:min-h-[min(calc(100svh-4.5rem),780px)] md:grid-cols-2`}>
            <div className="self-center pt-8 pb-10 md:py-16 md:pr-8">
              <h1 className="font-display text-5xl leading-[1.12] text-balance text-son lg:text-7xl lg:leading-[1.08]">
                Bên nhau mãi mãi
              </h1>
              <p className="mt-6 max-w-[34ch] text-lg leading-relaxed lg:text-xl">
                Thiệp cưới online làm riêng cho hai bạn. Gửi một đường link, cả nhà và bạn bè đều có thiệp trong tay.
              </p>
              <a
                href={contactLinks.length > 0 ? "#lien-he" : "#thiep"}
                className="mt-8 inline-flex min-h-12 items-center rounded-full bg-son px-7 font-semibold text-paper hover:bg-son-deep"
              >
                {contactLinks.length > 0 ? "Đặt thiệp cưới" : "Xem trong thiệp có gì"}
              </a>
            </div>
            <div className="relative -mx-5 h-[115vw] max-h-[620px] md:mx-0 md:h-auto md:max-h-none">
              <BetelArt className="absolute inset-0 size-full md:overflow-visible" />
            </div>
          </div>
        </section>

        <section id="ten-goi" className="bg-leaf text-paper">
          <div className={`${wrap} grid gap-8 py-16 md:grid-cols-2 md:gap-16 md:py-24`}>
            <h2 className="font-display text-4xl leading-tight text-balance lg:text-5xl">
              Ever và us, mãi mãi và chúng mình
            </h2>
            <div className="max-w-[60ch] space-y-4 text-lg leading-relaxed">
              <p>
                Everus ghép từ hai chữ ever và us, nghĩa là bên nhau mãi mãi. Người Việt mình cũng có một hình ảnh
                nói đúng điều đó: dây trầu quấn quanh thân cau.
              </p>
              <p>
                Trong sự tích trầu cau, người chồng hóa thành cây cau, người vợ hóa thành dây trầu, không rời nhau
                nữa. Mâm cưới có trầu cau cũng là vì vậy.
              </p>
            </div>
          </div>
        </section>

        <section id="thiep" className="bg-paper">
          <div className={`${wrap} py-16 md:py-24`}>
            <h2 className="font-display text-4xl leading-tight text-son lg:text-5xl">Trong thiệp có gì</h2>
            <dl className="mt-10 border-t border-leaf/25">
              {features.map((item) => (
                <div key={item.title} className="grid gap-1 border-b border-leaf/25 py-6 md:grid-cols-2 md:gap-16">
                  <dt className="font-display text-2xl">{item.title}</dt>
                  <dd className="max-w-[60ch] leading-relaxed">{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="cach-lam">
          <div className={`${wrap} py-16 md:py-24`}>
            <h2 className="font-display text-4xl leading-tight text-son lg:text-5xl">Ba bước là có thiệp</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {steps.map((step) => (
                <li key={step.title} className="min-w-0">
                  <h3 className="font-display text-2xl">{step.title}</h3>
                  <p className="mt-2 leading-relaxed wrap-break-word">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="lien-he" className="bg-son text-paper">
          <div className={`${wrap} py-16 md:py-24`}>
            <h2 className="max-w-[18ch] font-display text-4xl leading-tight text-balance lg:text-6xl lg:leading-[1.12]">
              Hai bạn sắp cưới? Kể Everus nghe với
            </h2>
            {contactLinks.length > 0 ? (
              <div className="mt-8 flex flex-wrap gap-3">
                {contactLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="inline-flex min-h-12 items-center rounded-full bg-paper px-7 font-semibold text-son-deep hover:bg-blush"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-lg">Sắp nhận đặt thiệp. Hẹn gặp hai bạn sớm tại {site.domain}.</p>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-leaf-deep text-paper">
        <div className={`${wrap} flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 py-8`}>
          <span className="font-display text-2xl">{site.name}</span>
          <span>Thiệp cưới online, {site.domain}</span>
        </div>
      </footer>
    </>
  );
}
