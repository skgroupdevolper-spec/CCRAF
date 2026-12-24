import "server-only";
import crypto from "node:crypto";
import { get, update, sql, insert } from "./db";
import { getSettings } from "./settings";
import { notify } from "./notify";
import { publish } from "./realtime";
import { sendTemplate, notifyAdminByEmail, siteUrl } from "./mail";
import { inr } from "./utils";

export async function razorpayCreateOrder(amountINR: number, receipt: string, notes: Record<string, string>) {
  const s = await getSettings();
  const { keyId, keySecret } = s.payments.razorpay;
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64") },
    body: JSON.stringify({ amount: Math.round(amountINR * 100), currency: "INR", receipt, notes }),
    signal: AbortSignal.timeout(15000),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.description || "Razorpay order failed");
  return json as { id: string; amount: number };
}

export function verifySignature(orderId: string, paymentId: string, signature: string, secret: string) {
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEq(expected, signature);
}

export function verifyWebhook(body: string, signature: string, secret: string) {
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  return safeEq(expected, signature);
}

function safeEq(a: string, b: string) {
  const A = Buffer.from(a || ""), B = Buffer.from(b || "");
  return A.length === B.length && crypto.timingSafeEqual(A, B);
}

export const newToken = () => crypto.randomBytes(16).toString("hex");

export async function nextReceiptNo() {
  const s = await getSettings();
  const rows = await sql(`SELECT COUNT(*) as n FROM donations WHERE receiptNo IS NOT NULL AND receiptNo != ''`);
  const y = new Date().getFullYear();
  return `${s.payments.receiptPrefix}-${y}-${String(Number(rows[0].n) + 1).padStart(5, "0")}`;
}

/** Mark a donation paid (idempotent): updates cause totals, notifies, emails receipt. */
export async function markPaid(id: number, extra: Record<string, any> = {}) {
  const d = await get("donations", id);
  if (!d) return null;
  if (d.status === "paid") return d;
  const receiptNo = d.receiptNo || (await nextReceiptNo());
  const paid = await update("donations", id, { ...extra, status: "paid", receiptNo, paidAt: new Date().toISOString() });
  if (!paid) return null;
  if (paid.campaignId) await sql(`UPDATE campaigns SET raised = COALESCE(raised,0) + ? WHERE id = ?`, [Number(paid.amount), Number(paid.campaignId)]);

  const who = paid.anonymous || !paid.showOnWall ? "Someone" : String(paid.name).split(" ")[0];
  publish("public", "donation", { who, amount: paid.amount, cause: paid.campaignTitle || "General Fund", campaignId: paid.campaignId });
  // Everything below (alerts, emails) runs in the background so the donor sees the receipt instantly.
  void afterPaid(paid, receiptNo).catch((e) => console.error("[afterPaid]", e));
  return paid;
}

async function afterPaid(paid: Record<string, any>, receiptNo: string) {
  await notify({ audience: "admin", kind: "donation", title: `New donation ${inr(paid.amount)}${paid.showOnWall && paid.message ? " 💬 awaiting wall approval" : ""}`, body: `${paid.name} · ${paid.campaignTitle || "General Fund"} · ${paid.method}${paid.message ? ` · "${String(paid.message).slice(0, 80)}"` : ""}`, link: `/admin/r/donations/${paid.id}` });

  const receiptUrl = `${siteUrl()}/donate/receipt/${paid.token}`;
  if (paid.email) await sendTemplate("donation", paid.email, { name: paid.name, amount: Number(paid.amount).toLocaleString("en-IN"), cause: paid.campaignTitle || "General Fund", receiptNo, receiptUrl });
  await notifyAdminByEmail("donation", `New donation ${inr(paid.amount)} from ${paid.name}`, `<p>A new donation has been received${paid.showOnWall && paid.message ? " — the donor left a message for the Donor Wall that needs your approval" : ""}.</p>`, {
    emoji: "💛", link: `/admin/r/donations/${paid.id}`,
    rows: [["Donor", String(paid.name)], ["Email", String(paid.email || "-")], ["Phone", String(paid.phone || "-")], ["Amount", inr(paid.amount)], ["Cause", String(paid.campaignTitle || "General Fund")], ["Method", String(paid.method)], ["Receipt", String(receiptNo)], ...(paid.message ? [["Message", String(paid.message)] as [string, string]] : [])],
  });
  // also add donor to subscribers (ignore duplicates)
  if (paid.email) await sql(`INSERT OR IGNORE INTO subscribers (email, name, active) VALUES (?, ?, 1)`, [paid.email, paid.name]).catch(() => {});
}

export { insert };
