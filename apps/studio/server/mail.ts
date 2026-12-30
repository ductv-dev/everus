import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins/email-otp";
import { anniversary, localDay } from "../lib/invitation.ts";
import type { Env } from "./db";
import { publicBase } from "./links.ts";
import { anniversaryEmail, loginEmail, OTP_MINUTES, type Email } from "./mail-templates.ts";

async function send(env: Env, to: string, message: Email, key: string) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) throw new Error("Chưa cấu hình Resend");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + env.RESEND_API_KEY,
      "Idempotency-Key": key,
    },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [to], ...message }),
  });
  if (!res.ok) throw new Error("Resend: " + res.status);
}
export const localOTP = (env: Env) =>
  new URL(env.APP_URL).hostname === "localhost" && env.LOCAL_OTP === "1";
export function auth(env: Env, localInbox?: (code: string) => void) {
  if (!env.BETTER_AUTH_SECRET) throw new Error("Thiếu BETTER_AUTH_SECRET");
  return betterAuth({
    baseURL: env.APP_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: env.DB,
    advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } },
    rateLimit: { enabled: true, storage: "database" },
    plugins: [
      emailOTP({
        storeOTP: "hashed",
        expiresIn: OTP_MINUTES * 60,
        async sendVerificationOTP({ email, otp, type }) {
          if (type !== "sign-in") throw new Error("Chỉ hỗ trợ đăng nhập");
          if (localOTP(env)) {
            if (email.endsWith("@example.test") && localInbox) localInbox(otp);
            else console.log("[Everus local]", email, otp);
            return;
          }
          await send(env, email, loginEmail(env.APP_URL, otp), crypto.randomUUID());
        },
      }),
    ],
  });
}

// 08:00 Vietnam. Only opt-ins tied to the current published date are eligible.
export async function anniversaries(env: Env, now: number) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return;
  const day = localDay(now),
    year = Number(day.slice(0, 4));
  const rows = await env.DB.prepare(
    `SELECT i.id, u.email, i.unsubscribe, i.live, i.slug,
    json_extract(i.published,'$.first') AS first, json_extract(i.published,'$.second') AS second,
    substr(json_extract(i.published,'$.events['||json_extract(i.published,'$.primary')||'].at'),1,10) AS wedding
    FROM invitations i JOIN user u ON u.id=i.owner
    WHERE i.notify=1 AND i.pro=1 AND i.published IS NOT NULL AND u.emailVerified=1`,
  ).all<{
    id: string;
    email: string;
    unsubscribe: string;
    live: number;
    slug: string;
    first: string;
    second: string;
    wedding: string;
  }>();
  for (const row of rows.results) {
    if (!anniversary(row.wedding, day)) continue;
    const claim = await env.DB.prepare(
      `INSERT OR IGNORE INTO deliveries(invitation,year)
      SELECT id,? FROM invitations WHERE id=? AND unsubscribe=? AND notify=1 AND pro=1`,
    )
      .bind(year, row.id, row.unsubscribe)
      .run();
    if (!claim.meta.changes) continue;
    try {
      await send(
        env,
        row.email,
        anniversaryEmail(env.APP_URL, {
          first: row.first,
          second: row.second,
          wedding: row.wedding,
          years: year - Number(row.wedding.slice(0, 4)),
          invitationUrl: row.live ? publicBase(env) + "/" + encodeURIComponent(row.slug) : undefined,
          unsubscribeUrl: env.APP_URL + "/?stop=" + encodeURIComponent(row.unsubscribe),
        }),
        "anniversary/" + row.id + "/" + year,
      );
      await env.DB.prepare("UPDATE deliveries SET sent=? WHERE invitation=? AND year=?")
        .bind(now, row.id, year)
        .run();
    } catch {
      // A timeout may have happened after acceptance. Keep the claim for manual reconciliation.
      console.error("Kiểm tra thư kỷ niệm chưa xác nhận", row.id, year);
    }
  }
}
