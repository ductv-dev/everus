import { PayOS } from "@payos/node";
import type { Context } from "hono";
import type { Bindings, Env } from "./db";

function client(env: Env) {
  if (env.PAYOS_API_KEY && env.PAYOS_CHECKSUM_KEY && env.PAYOS_CLIENT_ID) {
    return new PayOS({
      clientId: env.PAYOS_CLIENT_ID,
      apiKey: env.PAYOS_API_KEY,
      checksumKey: env.PAYOS_CHECKSUM_KEY,
    });
  }
}
export function price(env: Env) {
  const amount = Number(env.PRO_VND);
  return Number.isSafeInteger(amount) && amount > 0 && client(env) ? amount : null;
}
export async function checkout(c: Context<Bindings>) {
  const card = c.get("card"),
    db = c.env.DB,
    amount = price(c.env),
    payos = client(c.env);
  if (!amount || !payos || card.pro) return c.json({ error: "Chưa mở thanh toán cho thiệp này." }, 409);
  const pending = await db
    .prepare(
      "SELECT checkout FROM orders WHERE invitation=? AND amount=? AND paid IS NULL AND checkout IS NOT NULL AND created>? ORDER BY created DESC LIMIT 1",
    )
    .bind(card.id, amount, Date.now() - 30 * 60000)
    .first<{ checkout: string }>();
  if (pending) return c.json({ checkout: pending.checkout });
  const code = Date.now() * 100 + (crypto.getRandomValues(new Uint16Array(1))[0] % 100);
  const now = Date.now();
  const inserted = await db
    .prepare(
      `INSERT INTO orders(code,invitation,amount,created)
    SELECT ?,id,?,? FROM invitations WHERE id=? AND pro=0 AND NOT EXISTS
    (SELECT 1 FROM orders WHERE invitation=? AND paid IS NULL AND created>? AND (checkout IS NOT NULL OR created>?))`,
    )
    .bind(code, amount, now, card.id, card.id, now - 30 * 60000, now - 60000)
    .run();
  if (!inserted.meta.changes)
    return c.json({ error: "Đơn đang được xử lý. Hãy kiểm tra lại trạng thái thanh toán." }, 409);
  const url = c.env.APP_URL + "/?edit=" + card.id;
  const link = await payos.paymentRequests.create({
    orderCode: code,
    amount,
    description: "Everus Pro",
    returnUrl: url,
    cancelUrl: url,
    expiredAt: Math.floor(Date.now() / 1000) + 1800,
  });
  if (link.amount !== amount || link.orderCode !== code || link.currency !== "VND")
    throw new Error("Sai thông tin đơn");
  await db
    .prepare("UPDATE orders SET link=?,checkout=? WHERE code=?")
    .bind(link.paymentLinkId, link.checkoutUrl, code)
    .run();
  return c.json({ checkout: link.checkoutUrl });
}

export async function reconcile(c: Context<Bindings>) {
  const card = c.get("card"),
    payos = client(c.env);
  if (card.pro || !payos) return c.json({ pro: card.pro });
  const pending = await c.env.DB.prepare(
    "SELECT code,link,amount FROM orders WHERE invitation=? AND paid IS NULL AND link IS NOT NULL ORDER BY created DESC LIMIT 1",
  )
    .bind(card.id)
    .first<{ code: number; link: string; amount: number }>();
  if (!pending) return c.json({ pro: false });
  const status = await payos.paymentRequests.get(pending.link);
  if (
    status.id !== pending.link ||
    status.orderCode !== pending.code ||
    status.amount !== pending.amount
  )
    throw Error("Sai thông tin đơn");
  if (status.status === "CANCELLED" || status.status === "EXPIRED") {
    await c.env.DB.prepare("UPDATE orders SET checkout=NULL WHERE code=? AND paid IS NULL")
      .bind(pending.code)
      .run();
  }
  if (status.status !== "PAID" || status.amountPaid !== pending.amount) return c.json({ pro: false });
  const tx = status.transactions.find((t) => t.amount === pending.amount && t.reference);
  if (!tx) return c.json({ pro: false });
  await c.env.DB.prepare("UPDATE orders SET reference=?,paid=? WHERE code=? AND link=? AND paid IS NULL")
    .bind(tx.reference, Date.now(), pending.code, pending.link)
    .run();
  return c.json({ pro: true });
}

export async function webhook(c: Context<Bindings>) {
  const payos = client(c.env);
  if (!payos) return c.body(null, 503);
  const body = await c.req.json();
  const data = await payos.webhooks.verify(body).catch(() => null);
  if (!data) return c.body(null, 400);
  if (
    !body.success ||
    body.code !== "00" ||
    data.code !== "00" ||
    data.currency !== "VND" ||
    !data.reference
  )
    return c.body(null, 200);
  // Only a matching order can transition. D1 trigger grants Pro in the same transaction.
  const result = await c.env.DB.prepare(
    `UPDATE orders SET reference=?,paid=?
    WHERE code=? AND amount=? AND link=? AND paid IS NULL`,
  )
    .bind(data.reference, Date.now(), data.orderCode, data.amount, data.paymentLinkId)
    .run();
  if (!result.meta.changes) console.warn("Webhook trùng hoặc cần đối soát", data.orderCode);
  return c.body(null, 200);
}
