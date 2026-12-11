import { getSettings } from "@/lib/settings";
import { get } from "@/lib/db";
import { verifySignature, markPaid } from "@/lib/payments";
import { bad, ok } from "@/lib/http";

export async function POST(req: Request) {
  const s = await getSettings();
  const b = await req.json().catch(() => ({}));
  const d = await get("donations", Number(b.donationId));
  if (!d) return bad("Donation not found", 404);
  if (b.demo) {
    const rp = s.payments.razorpay;
    if (!s.payments.demoMode || (rp.keyId && rp.keySecret) || d.method !== "demo" || d.token !== b.token) return bad("Demo payments are disabled");
    const paid = await markPaid(d.id, { paymentId: "demo_" + Date.now() });
    return ok({ token: paid?.token });
  }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = b;
  if (!razorpay_order_id || razorpay_order_id !== d.orderId) return bad("Order mismatch");
  if (!verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, s.payments.razorpay.keySecret)) return bad("Signature verification failed");
  const paid = await markPaid(d.id, { paymentId: razorpay_payment_id });
  return ok({ token: paid?.token });
}
