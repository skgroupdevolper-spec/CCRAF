import { draftDonation } from "@/lib/donations";
import { notify } from "@/lib/notify";
import { notifyAdminByEmail, sendTemplate } from "@/lib/mail";
import { limited, bad, ok, str } from "@/lib/http";
import { inr } from "@/lib/utils";

export async function POST(req: Request) {
  if (limited(req, "manual", 5)) return bad("Too many attempts", 429);
  const b = await req.json().catch(() => ({}));
  const method = b.method === "bank" ? "bank" : "upi";
  if (str(b.utr).length < 6) return bad("Please enter the transaction reference / UTR");
  if (!(Number(b.amount) > 0)) return bad("Invalid amount");
  let d;
  try { d = await draftDonation(b, method, "pending"); } catch (e: any) { return bad(e.message); }
  if (!d) return bad("Could not save", 500);
  await notify({ audience: "admin", kind: "donation", title: `Verify ${method.toUpperCase()} donation ${inr(d.amount)}`, body: `${d.name} · UTR ${d.utr}`, link: `/admin/r/donations/${d.id}` });
  if (d.email) sendTemplate("donationPending", d.email, { name: d.name, amount: Number(d.amount).toLocaleString("en-IN"), method, utr: d.utr });
  notifyAdminByEmail("donation", `Verify ${method.toUpperCase()} donation ${inr(d.amount)}`, `<p>Please match this reference with your bank statement, then mark the donation as <b>paid</b> — the donor's 80G receipt is sent automatically.</p>`, {
    emoji: "⏳", link: `/admin/r/donations/${d.id}`,
    rows: [["Donor", String(d.name)], ["Email", String(d.email || "-")], ["Phone", String(d.phone || "-")], ["Amount", inr(d.amount)], ["Method", method.toUpperCase()], ["UTR / reference", String(d.utr)]],
  });
  return ok({ token: d.token });
}
