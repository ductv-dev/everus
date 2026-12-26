import Image from "next/image";
import { Icon, Rings, Wordmark } from "@/components/art";
import { Header } from "@/components/header";
import { Collection, SampleButton } from "@/components/invitations";
import { contact, site, zaloUrl } from "@/lib/site";

const benefits = [
  ["pen", "Thiết kế riêng", "Theo câu chuyện của hai bạn"],
  ["mobile", "Tối ưu di động", "Không cần cài ứng dụng"],
  ["approval", "Duyệt trước khi gửi", "Xem và góp ý trực tiếp"],
  ["send", "Dễ dàng chia sẻ", "Qua Zalo, Messenger, email"],
] as const;

const features = [
  ["photo", "Album ảnh và chuyện tình", "Từ tấm ảnh đầu tiên chụp chung đến bộ ảnh cưới, hai bạn chọn những kỷ niệm muốn kể với khách mời."],
  ["pin", "Lịch cưới và bản đồ", "Ghi rõ từng buổi lễ, giờ đón khách và địa chỉ hai nhà. Khách chạm vào địa điểm để mở chỉ đường."],
  ["calendar", "Xác nhận tham dự", "Khách báo có thể đến dự ngay trong thiệp, giúp hai nhà dự tính số bàn tiệc."],
  ["heart", "Sổ lời chúc", "Dành một khoảng nhỏ để bạn bè, người thân ở gần hay xa đều có thể gửi vài dòng mừng ngày cưới."],
] as const;

const steps = [
  ["Chia sẻ ý tưởng", "Nhắn Everus mẫu bạn thích, ngày cưới và những điều bạn muốn có trên thiệp để được tư vấn và báo giá."],
  ["Cùng hoàn thiện thiệp", "Gửi ảnh và thông tin buổi lễ. Everus dựng bản xem thử để hai bạn kiểm tra từng chi tiết và góp ý."],
  ["Gửi lời mời", "Khi hai bạn ưng ý, Everus bàn giao đường dẫn riêng. Chỉ cần sao chép và gửi cùng lời nhắn đến từng vị khách."],
];

const questions = [
  ["Làm thiệp cưới online hết bao nhiêu?", "Hãy gửi Everus mẫu thiệp bạn thích cùng những phần cần thiết kế riêng. Everus sẽ báo giá theo yêu cầu để hai bạn cân nhắc trước khi đặt."],
  ["Cần chuẩn bị gì để bắt đầu?", "Hai bạn có thể bắt đầu với tên cô dâu, chú rể, ngày cưới và một mẫu thiệp ưng ý. Khi làm thiệp, hãy chuẩn bị thêm giờ, địa điểm từng buổi lễ, ảnh và lời mời."],
  ["Có thể làm thiệp cho cả hai nhà không?", "Có. Hai bạn gửi lịch và địa chỉ của từng nhà để Everus trình bày riêng từng buổi lễ, kèm đường dẫn bản đồ tương ứng."],
  ["Mình có được xem trước và yêu cầu chỉnh sửa?", "Có. Everus gửi bản xem thử để hai bạn mở trên điện thoại, rà lại tên, ngày giờ, địa điểm và góp ý trước khi gửi cho khách."],
  ["Khách mời có cần tải ứng dụng không?", `Khách chỉ cần mở đường dẫn dạng minhanh-hoangnam.${site.domain} bằng trình duyệt trên điện thoại hoặc máy tính.`],
];

export default function HomePage() {
  return (
    <div id="trang-chu">
      <Header />
      <main>
        <section className="hero">
          <div className="hero-image">
            <Image unoptimized src="/images/loi-moi.webp" width={1402} height={1122} fetchPriority="high"
              loading="eager" alt="Thiệp cưới Minh Anh và Hoàng Nam trên điện thoại đặt cạnh phong bì đỏ và nhẫn cưới" />
          </div>
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="eyebrow"><Rings /> Thiệp cưới online</p>
              <h1>Một lời mời,<br /><em>một đời bên nhau
                <svg className="flourish" viewBox="0 0 220 32" fill="none" aria-hidden="true">
                  <path pathLength="1" d="M2 27Q61 4 170 13C199 16 196 27 188 20C171 6 189-3 193 13C205-6 219 3 198 18Q187 26 182 30" />
                </svg>
              </em></h1>
              <p className="intro">Everus thiết kế thiệp cưới online từ những bức ảnh và câu chuyện của hai bạn. Một đường link gửi trọn lời mời đến những người thương.</p>
              <div className="actions">
                <a className="button" href="#mau-thiep">Khám phá mẫu thiệp <Icon name="arrow" /></a>
                <SampleButton index={0} compact />
              </div>
            </div>
          </div>
        </section>

        <div className="benefits">
          <ul className="wrap">
            {benefits.map(([icon, title, text]) => (
              <li key={title}>
                <Icon name={icon} />
                <div><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </ul>
        </div>

        <section id="mau-thiep" className="wrap section collection">
          <div className="section-title">
            <p className="eyebrow">Bộ sưu tập</p>
            <h2>Chọn một <em>phong cách riêng</em></h2>
            <p>Mở từng mẫu để xem thiệp như một vị khách trong ngày vui của bạn.</p>
          </div>
          <Collection />
        </section>

        <section id="tinh-nang" className="feature-section">
          <div className="wrap section feature-grid">
            <div className="portrait">
              <Image unoptimized src="/images/ngay-cuoi.webp" width={1000} height={1250} alt="Cô dâu đeo nhẫn cưới bên bó hoa trắng" />
              <p>Ever &amp; Us</p>
            </div>
            <div>
              <p className="eyebrow">Tính năng</p>
              <h2>Trong thiệp <em>có gì?</em></h2>
              <ul className="features">
                {features.map(([icon, title, text]) => (
                  <li key={title}><Icon name={icon} /><div><h3>{title}</h3><p>{text}</p></div></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="quy-trinh" className="wrap section process">
          <div className="section-title">
            <p className="eyebrow">Quy trình đặt thiệp</p>
            <h2>Ba bước để <em>gửi lời mời</em></h2>
          </div>
          <ol>
            {steps.map(([title, text], i) => (
              <li key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ol>
        </section>

        <section id="cau-hoi" className="wrap section faq">
          <div>
            <p className="eyebrow">Giải đáp</p>
            <h2>Câu hỏi <em>thường gặp</em></h2>
          </div>
          <div>
            {questions.map(([question, answer]) => (
              <details key={question} name="question">
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="lien-he" className="contact">
          <div className="wrap section">
            <Rings />
            <h2>Cùng Everus viết <em>lời mời của bạn</em></h2>
            <p>{zaloUrl || contact.facebook
              ? "Gửi ngày cưới và mẫu thiệp bạn thích để Everus tư vấn thiết kế và báo giá."
              : "Sắp nhận đặt thiệp. Hẹn gặp hai bạn tại " + site.domain + "."}</p>
            <div className="actions">
              {zaloUrl && (
                <>
                  <a className="button" href={zaloUrl} target="_blank" rel="noopener noreferrer"><Icon name="chat" /> Nhắn Zalo cho Everus</a>
                  <a className="telephone" href={`tel:${contact.zalo}`}>{contact.zalo.replace(/(\d{4})(\d{3})(\d{3})/, "$1 $2 $3")}</a>
                </>
              )}
              {contact.facebook && <a className="button" href={contact.facebook}>Nhắn Facebook</a>}
            </div>
          </div>
        </section>
      </main>

      <footer className="wrap">
        <Wordmark />
        <span>© {site.name} · Thiệp cưới online</span>
        <a href="#trang-chu">Về đầu trang <Icon name="arrow" /></a>
      </footer>
    </div>
  );
}
