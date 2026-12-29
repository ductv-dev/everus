export const site = {
  name: "Everus",
  domain: "everus.io.vn",
  url: "https://everus.io.vn",
  studio: (process.env.NEXT_PUBLIC_STUDIO_URL || "https://app.everus.io.vn").replace(/\/+$/, ""),
  description:
    "Khám phá mẫu thiệp cưới online của Everus. Thiết kế riêng với ảnh và câu chuyện của hai bạn, kèm bản đồ, xác nhận tham dự và sổ lời chúc.",
};

export const contact = {
  zalo: "0866791931",
  facebook: "",
};

export const zaloUrl = contact.zalo ? `https://zalo.me/${contact.zalo}` : "";
