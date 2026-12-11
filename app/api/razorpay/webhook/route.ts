import { getSettings } from "@/lib/settings";
import { getBy, update } from "@/lib/db";
import { verifyWebhook, markPaid } from "@/lib/payments";

// Configure in Razorpay Dashboard → Webhooks: URL https://yourdomain/api/razorpay/webhook
// Events: payment.captured, payment.failed, order.paid
export async function POST(req: Request) {
  const s = await getSettings();
  const body = await req.text();
  const sig = req.headers.get("x-razorpay-signature") || "";
  const secret = s.payments.razorpay.webhookSecret;
  if (!secret || !verifyWebhook(body, sig, secret)) return new Response("invalid signature", { status: 400 });
  const evt = JSON.parse(body);
  const pay = evt?.payload?.payment?.entity;
  const orderId = pay?.order_id || evt?.payload?.order?.entity?.id;
  if (!orderId) return new Response("ok");
  const d = await getBy("donations", "orderId", orderId);
  if (!d) return new Response("ok");
  if (evt.event === "payment.captured" || evt.event === "order.paid") await markPaid(d.id, { paymentId: pay?.id || d.paymentId });
  else if (evt.event === "payment.failed" && d.status !== "paid") await update("donations", d.id, { status: "failed" });
  return new Response("ok");
}
