import { draftDonation } from "@/lib/donations";
import { notify } from "@/lib/notify";
import { notifyAdminByEmail } from "@/lib/mail";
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
  notifyAdminByEmail("donation", `Pending ${method} donation ${inr(d.amount)} – please verify`, `<p>${d.name} reports a ${method} transfer of ${inr(d.amount)} (UTR ${d.utr}). Mark it as paid in the admin panel to send the receipt.</p>`);
  return ok({ token: d.token });
}
