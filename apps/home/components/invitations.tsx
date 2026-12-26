"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { contact, zaloUrl } from "@/lib/site";
import { Icon } from "./art";

const invitations = [
  {
    id: "vuon-yeu", title: "Vườn yêu", style: "Lãng mạn",
    couple: "Minh Anh & Hoàng Nam", date: "18 . 12 . 2027",
    note: "Từ buổi hẹn đầu dưới tán cây đến ngày cùng nhau về một nhà, chúng mình luôn muốn có bạn ở bên trong những khoảnh khắc đẹp nhất.",
  },
  {
    id: "song-hy", title: "Song hỷ", style: "Truyền thống",
    couple: "Thanh Tú & Gia Huy", date: "20 . 11 . 2027",
    note: "Ngày hai nhà chung một niềm vui, chúng mình trân trọng mời bạn đến nâng ly và cùng gia đình đón mừng lễ thành hôn.",
  },
  {
    id: "loi-the", title: "Lời thề", style: "Tối giản",
    couple: "Hà My & Đức Minh", date: "16 . 10 . 2027",
    note: "Chúng mình đã chọn nhau cho tất cả những ngày sau. Hẹn gặp bạn trong buổi tiệc nhỏ đánh dấu ngày đầu tiên của hành trình ấy.",
  },
];

type Invitation = (typeof invitations)[number];

function Cover({ sample }: { sample: Invitation }) {
  return (
    <span className={`cover ${sample.id}`}>
      <Image unoptimized src={`/images/${sample.id}.webp`} width={900} height={1125}
        alt={`Ảnh cưới của ${sample.couple}`} />
      <span className="cover-caption">
        <span>{sample.id === "song-hy" ? "Lễ thành hôn" : "Save the date"}</span>
        <span className="names">{sample.couple}</span>
        <span>{sample.date}</span>
      </span>
    </span>
  );
}

function Preview({ sample }: { sample: Invitation }) {
  const [attending, setAttending] = useState<boolean | null>(null);

  return (
    <>
      <Cover sample={sample} />
      <div className="invitation-body">
        <p>{sample.note}</p>
        <Icon name="heart" />
        <h3>Tiệc cưới</h3>
        <p>18:00 · Thứ Bảy · {sample.date.replaceAll(" . ", "/")}</p>
        <p>44 Lý Thường Kiệt, Hà Nội</p>
        <a className="map-link" href="https://www.google.com/maps/search/?api=1&query=44+Ly+Thuong+Kiet+Ha+Noi" target="_blank" rel="noopener noreferrer">
          <Icon name="pin" /> Xem bản đồ
        </a>
        <fieldset>
          <legend>Bạn đến chung vui chứ?</legend>
          <div>
            {[true, false].map((option) => (
              <button key={String(option)} aria-pressed={attending === option} onClick={() => setAttending(option)}>
                {option ? "Mình sẽ đến" : "Rất tiếc, mình bận"}
              </button>
            ))}
          </div>
          <p role="status">{attending === null ? "Bản xem thử, lựa chọn của bạn sẽ không được lưu."
            : attending ? "Cảm ơn bạn! Hẹn gặp bạn tại tiệc cưới." : "Cảm ơn bạn đã báo cho chúng mình biết."}</p>
        </fieldset>
      </div>
    </>
  );
}

export function SampleButton({ index, compact = false }: { index: number; compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState(false);
  const sample = invitations[index];

  return (
    <>
      <button className={compact ? "button secondary" : "sample"} aria-haspopup="dialog"
        onClick={() => {
          setPreview(true);
          dialog.current?.showModal();
        }}>
        {compact ? <><Icon name="play" /> Xem thử thiệp</> : (
          <>
            <Cover sample={sample} />
            <span className="sample-info">
              <span>{sample.title}<small>{sample.style}</small></span>
              <span className="sample-open">Xem thiệp <Icon name="external" /></span>
            </span>
          </>
        )}
      </button>
      <dialog ref={dialog} aria-label={`Thiệp mẫu ${sample.title}`}
        onClose={() => setPreview(false)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className={`preview ${sample.id}`}>
          <div className="preview-head">
            Thiệp mẫu · {sample.title}
            <button aria-label="Đóng thiệp" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
          </div>
          {preview && <div className="preview-scroll"><Preview sample={sample} /></div>}
          {zaloUrl || contact.facebook ? (
            <a className="button" href={zaloUrl || contact.facebook} target="_blank" rel="noopener noreferrer">
              Hỏi về mẫu này qua {zaloUrl ? "Zalo" : "Facebook"} <Icon name="external" />
            </a>
          ) : (
            <button className="button" onClick={() => dialog.current?.close()}>Quay lại</button>
          )}
        </div>
      </dialog>
    </>
  );
}

export function Collection() {
  return (
    <div className="samples">
      {invitations.map((sample, index) => <SampleButton key={sample.id} index={index} />)}
    </div>
  );
}
