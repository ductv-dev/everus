import { integer, text, sqliteTable } from "drizzle-orm/sqlite-core";
import type { Invitation, PublicInvitation, Key } from "../lib/invitation";

export type Env = {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS: Fetcher;
  APP_URL: string;
  PUBLIC_URL?: string;
  BETTER_AUTH_SECRET: string;
  ADMIN_EMAIL?: string;
  LOCAL_OTP?: string;
  RESEND_API_KEY?: string;
  MAIL_FROM?: string;
  PAYOS_CLIENT_ID?: string;
  PAYOS_API_KEY?: string;
  PAYOS_CHECKSUM_KEY?: string;
  PRO_VND?: string;
};
const bool = (name: string) => integer(name, { mode: "boolean" }).notNull().default(false);
export const cards = sqliteTable("invitations", {
  id: text("id").primaryKey(),
  owner: text("owner").notNull(),
  slug: text("slug").notNull().unique(),
  draft: text("draft", { mode: "json" }).$type<Invitation>().notNull(),
  published: text("published", { mode: "json" }).$type<PublicInvitation>(),
  version: integer("version").notNull().default(1),
  updated: integer("updated").notNull(),
  pro: bool("pro"),
  live: bool("live"),
  notify: bool("notify"),
  unsubscribe: text("unsubscribe"),
});
export const catalog = sqliteTable("components", {
  key: text("key").$type<Key>().primaryKey(),
  label: text("label").notNull(),
  pro: bool("pro"),
  active: bool("active"),
});
export type Bindings = {
  Bindings: Env;
  Variables: { userId: string; admin: boolean; email: string; card: typeof cards.$inferSelect };
};
