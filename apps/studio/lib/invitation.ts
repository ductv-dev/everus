import { z } from "zod";

export const themes = {
  "vuon-yeu": "Vườn yêu",
  "song-hy": "Song hỷ",
  "loi-the": "Lời thề",
};
export const sections = {
  intro: "Mở đầu",
  hero: "Ảnh cưới",
  family: "Hai gia đình",
  event: "Lịch cưới",
  map: "Bản đồ",
  gallery: "Album",
  counter: "Ngày cưới",
};
export type Section = keyof typeof sections;
export type Theme = keyof typeof themes;
export const variants = {
  "intro.simple": "Lời mời",
  "intro.envelope": "Phong bì mở thư",
  "hero.single": "Ảnh dọc",
  "hero.arch": "Khung vòm",
  "family.simple": "Danh sách",
  "family.columns": "Đối xứng",
  "event.card": "Thẻ sự kiện",
  "event.timeline": "Dòng thời gian",
  "map.link": "Mở Google Maps",
  "map.card": "Thẻ địa điểm",
  "gallery.grid": "Lưới ảnh",
  "gallery.slides": "Trượt ảnh",
  "counter.simple": "Đếm ngày",
  "counter.tiles": "Lịch ô số",
};
export type Key = keyof typeof variants;
export type Policy = { key: Key; label: string; pro: boolean; active: boolean };
export const keys = Object.keys(variants) as Key[];
export const sectionOf = (key: Key) => key.split(".")[0] as Section;
export const keySchema = z.enum(keys);
export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(64)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const line = z.string().trim().max(100);
const ceremony = z
  .object({
    title: line,
    at: z
      .string()
      .refine(
        (s) =>
          s === "" ||
          (z.iso.datetime({ local: true, precision: -1 }).safeParse(s).success && s.length === 16),
      ),
    address: z.string().trim().max(250),
  })
  .strict();
export const invitationSchema = z
  .object({
    version: z.literal(1),
    theme: z.enum(Object.keys(themes) as Theme[]),
    first: line,
    second: line,
    familyA: line,
    familyB: line,
    note: z.string().trim().max(600),
    events: z.array(ceremony).min(1).max(6),
    primary: z.number().int().min(0),
    photos: z.array(z.uuid()).max(20),
    blocks: z
      .array(z.object({ key: keySchema, visible: z.boolean() }).strict())
      .length(Object.keys(sections).length),
  })
  .strict()
  .refine(
    (d) =>
      d.primary < d.events.length &&
      new Set(d.blocks.map((b) => sectionOf(b.key))).size === d.blocks.length &&
      d.blocks.some((b) => sectionOf(b.key) === "event" && b.visible) &&
      d.blocks.some((b) => sectionOf(b.key) === "hero" && b.visible),
  );
export type Invitation = z.infer<typeof invitationSchema>;
export type PublicInvitation = Omit<Invitation, "familyA" | "familyB" | "note"> &
  Partial<Pick<Invitation, "familyA" | "familyB" | "note">>;

export function blank(theme: Theme): Invitation {
  return {
    version: 1,
    theme,
    first: "",
    second: "",
    familyA: "",
    familyB: "",
    note: "Trân trọng kính mời bạn đến chung vui cùng gia đình chúng mình.",
    events: [{ title: "Tiệc cưới", at: "", address: "" }],
    primary: 0,
    photos: [],
    blocks: (Object.keys(sections) as Section[]).map((slot) => ({
      key: keys.find((k) => sectionOf(k) === slot)!,
      visible: slot !== "family" && slot !== "gallery",
    })),
  };
}

export function publishErrors(
  data: Invitation,
  policies: Policy[],
  pro: boolean,
  live?: PublicInvitation,
) {
  const errors: string[] = [];
  if (!data.first || !data.second) errors.push("Điền tên của cả hai bạn.");
  if (data.events.some((e) => !e.title || !e.at || !e.address))
    errors.push("Điền đủ tên, giờ và địa điểm mỗi buổi lễ.");
  for (const { key, visible } of data.blocks) {
    if (!visible) continue;
    const policy = policies.find((p) => p.key === key);
    const retained = live?.blocks.some((b) => b.key === key);
    if (!policy || (!retained && !policy.active)) errors.push(variants[key] + " đã ngừng cung cấp.");
    else if (!retained && !pro && policy.pro) errors.push(policy.label + " cần gói Pro.");
    if (sectionOf(key) === "gallery" && !data.photos.length)
      errors.push("Thêm ảnh cho album hoặc ẩn phần này.");
    if (sectionOf(key) === "family" && (!data.familyA || !data.familyB))
      errors.push("Điền thông tin của hai gia đình.");
  }
  return errors;
}

// Explicitly project public fields. Hidden sections must never leak in the JSON response.
export function snapshot(d: Invitation): PublicInvitation {
  const blocks = d.blocks.filter((b) => b.visible);
  const has = (s: Section) => blocks.some((b) => sectionOf(b.key) === s);
  return {
    version: d.version,
    theme: d.theme,
    first: d.first,
    second: d.second,
    blocks,
    events: d.events,
    primary: d.primary,
    photos: has("gallery") ? d.photos : d.photos.slice(0, 1),
    ...(has("intro") && { note: d.note }),
    ...(has("family") && { familyA: d.familyA, familyB: d.familyB }),
  };
}

export const localDay = (time: number) => new Date(time + 7 * 3600000).toISOString().slice(0, 10);
export function counter(at: string, now: number) {
  if (!at) return { label: "Ngày cưới", value: "Chưa chọn ngày" };
  const diff = Date.parse(at + ":00+07:00") - now;
  const days = (Date.parse(localDay(now)) - Date.parse(at.slice(0, 10))) / 86400000;
  if (diff > 0) {
    const seconds = Math.ceil(diff / 1000);
    const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
    return { label: "Đếm ngược đến ngày cưới", value: Math.floor(seconds / 86400) + " ngày " + clock };
  }
  return days
    ? { label: "Chúng mình đã cưới", value: days + " ngày" }
    : { label: "Ngày chung đôi", value: "Chính là hôm nay" };
}
export function anniversary(day: string, today: string) {
  const year = Number(today.slice(0, 4));
  if (Number(day.slice(0, 4)) >= year) return false;
  const target = year + day.slice(4);
  return today === (new Date(target).toISOString().slice(0, 10) === target ? target : year + "-02-28");
}

export type Layout = Pick<Invitation, "blocks" | "theme" | "version">;
export type Template = { id: string; name: string; layout: Layout };
export function layoutOf({ blocks, theme, version }: Invitation): Layout {
  return { blocks: blocks.map(({ key, visible }) => ({ key, visible })), theme, version };
}
export function freeLayout(theme: Theme, policies: Policy[]): Layout {
  const layout = layoutOf(blank(theme));
  for (const block of layout.blocks) {
    const policy = policies.find((p) => sectionOf(p.key) === sectionOf(block.key) && p.active && !p.pro);
    if (policy) block.key = policy.key;
  }
  return layout;
}
