import type { Template, Invitation, Policy, PublicInvitation } from "../lib/invitation";
export type Summary = { id: string; slug: string; live: boolean; pro: boolean };
export type Card = Summary & {
  draft: Invitation;
  published: PublicInvitation | null;
  version: number;
  notify: boolean;
};
export type Studio = {
  publicBase: string;
  list: Summary[];
  templates: Template[];
  components: Policy[];
  admin: boolean;
  email: string;
  price: number | null;
  mail: boolean;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly local = false,
  ) {
    super(message);
  }
}
export async function api<T>(path: string, data?: unknown): Promise<T> {
  const res = await fetch(
    "/api/" + path,
    data === undefined
      ? {}
      : {
          method: "POST",
          body: data instanceof Blob ? data : JSON.stringify(data),
          headers: { "Content-Type": data instanceof Blob ? data.type : "application/json" },
        },
  );
  const result = (await res.json().catch(() => null)) as {
    error?: string;
    message?: string;
    local?: boolean;
  } | null;
  if (!res.ok)
    throw new ApiError(
      result?.error || result?.message || "Thao tác chưa thành công.",
      res.status,
      result?.local,
    );
  return result as T;
}
export async function webp(file: File) {
  if (file.size > 20 * 1024 * 1024) throw Error("Chọn ảnh dưới 20 MB.");
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => {
        if (blob?.type === "image/webp") resolve(blob);
        else reject(Error("Trình duyệt chưa hỗ trợ chuyển ảnh sang WebP."));
      },
      "image/webp",
      0.83,
    ),
  );
}
