import { getSettings } from "@/lib/settings";
import { update } from "@/lib/db";
import { draftDonation } from "@/lib/donations";
import { razorpayCreateOrder } from "@/lib/payments";
import { limited, bad, ok } from "@/lib/http";

export async function POST(req: Request) {
  if (limited(req, "order", 10)) return bad("Too many attempts, please wait a minute", 429);
  const s = await getSettings();
  const b = await req.json().catch(() => ({}));
  const amount = Math.round(Number(b.amount));
  if (!amount || amount < (s.payments.minAmount || 1) || amount > 10_000_000) return bad(`Minimum donation is ₹${s.payments.minAmount}`);
  const rp = s.payments.razorpay;
  const live = rp.enabled && rp.keyId && rp.keySecret;
  if (!live && !s.payments.demoMode) return bad("Online payments are not configured yet. Please use UPI or bank transfer.");
  let d;
  try { d = await draftDonation(b, live ? "razorpay" : "demo", "created"); } catch (e: any) { return bad(e.message); }
  if (!d) return bad("Could not create donation", 500);
  if (!live) return ok({ demo: true, donationId: d.id, token: d.token });
  try {
    const order = await razorpayCreateOrder(amount, `don_${d.id}`, { donationId: String(d.id), cause: String(d.campaignTitle) });
    await update("donations", d.id, { orderId: order.id });
    return ok({ orderId: order.id, amount: order.amount, keyId: rp.keyId, donationId: d.id });
  } catch (e: any) {
    await update("donations", d.id, { status: "failed" });
    return bad(e.message || "Payment gateway error", 502);
  }
}
