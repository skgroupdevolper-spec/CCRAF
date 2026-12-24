import { getSettings } from "@/lib/settings";
import { get } from "@/lib/db";
import { verifySignature, markPaid } from "@/lib/payments";
import { bad, ok } from "@/lib/http";

export async function POST(req: Request) {
  const s = await getSettings();
  const b = await req.json().catch(() => ({}));
  const id = Number(b.donationId);
  if (!Number.isInteger(id) || id <= 0) return bad("Invalid donation");
  const d = await get("donations", id).catch(() => null);
  if (!d) return bad("Donation not found", 404);
  if (b.demo) {
    const rp = s.payments.razorpay;
    if (!s.payments.demoMode || (rp.keyId && rp.keySecret) || d.method !== "demo" || d.token !== b.token) return bad("Demo payments are disabled");
    const paid = await markPaid(d.id, { paymentId: "demo_" + Date.now() });
    return ok({ token: paid?.token });
  }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = b;
  if (!razorpay_order_id || razorpay_order_id !== d.orderId) return bad("Order mismatch");
  let valid = false;
  try { valid = !!razorpay_payment_id && !!razorpay_signature && verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, s.payments.razorpay.keySecret); } catch {}
  if (!valid) return bad("Signature verification failed");
  const paid = await markPaid(d.id, { paymentId: razorpay_payment_id });
  return ok({ token: paid?.token });
}
