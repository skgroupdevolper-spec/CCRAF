import { getBy } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { notFound } from "next/navigation";
import { inr, fmtDate } from "@/lib/utils";
import PrintButton from "@/components/site/PrintButton";
import { CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
export const metadata = { title: "Donation Receipt", robots: { index: false } };

function words(n: number): string {
  const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x: number) => (x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? " " + a[x % 10] : ""));
  const three = (x: number) => (x >= 100 ? a[Math.floor(x / 100)] + " Hundred" + (x % 100 ? " " + two(x % 100) : "") : two(x));
  if (!n) return "Zero";
  let out = "";
  const cr = Math.floor(n / 1e7), lk = Math.floor((n % 1e7) / 1e5), th = Math.floor((n % 1e5) / 1e3), rest = n % 1e3;
  if (cr) out += three(cr) + " Crore ";
  if (lk) out += two(lk) + " Lakh ";
  if (th) out += two(th) + " Thousand ";
  if (rest) out += three(rest);
  return out.trim();
}

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{32}$/.test(token)) notFound();
  const d = await getBy("donations", "token", token);
  if (!d) notFound();
  const s = await getSettings();
  const paid = d.status === "paid";
  return (
    <div className="container-x py-10 max-w-3xl">
      <div className="text-center mb-8 no-print">
        {paid ? <CheckCircle2 size={64} className="mx-auto text-secondary" /> : <Clock size={64} className="mx-auto text-primary" />}
        <h1 className="mt-3 text-3xl md:text-4xl">{paid ? `Thank you, ${String(d.name).split(" ")[0]}!` : "Payment under verification"}</h1>
        <p className="text-muted mt-2">{paid ? s.payments.thankYouMessage : "We'll verify your transfer and email your 80G receipt within 24–48 hours."}</p>
        <div className="flex justify-center gap-3 mt-5">{paid && <PrintButton />}<Link href="/" className="btn btn-ghost">Back to home</Link></div>
      </div>
      <div className="bg-white rounded-2xl shadow-xl border border-black/5 p-8 md:p-10 text-[15px]">
        <div className="flex justify-between items-start gap-4 border-b pb-6">
          <div className="flex gap-3 items-center">
            {s.general.logo && <img src={s.general.logo} alt="" className="h-14 w-auto" />}
            <div><b className="text-lg font-head">{s.general.fullName}</b><div className="text-sm text-gray-500 max-w-xs">{s.contact.address}</div><div className="text-sm text-gray-500">PAN: {s.payments.org.pan}</div></div>
          </div>
          <div className="text-right"><div className="text-xs uppercase tracking-widest text-gray-500">{paid ? "Donation Receipt" : "Acknowledgement"}</div><b className="text-lg">{d.receiptNo || "PENDING"}</b><div className="text-sm text-gray-500">{fmtDate(d.paidAt || d.createdAt)}</div></div>
        </div>
        <table className="w-full mt-6 [&_td]:py-2 [&_td:first-child]:text-gray-500 [&_td:first-child]:w-44">
          <tbody>
            <tr><td>Received from</td><td><b>{d.name}</b></td></tr>
            {d.pan && <tr><td>Donor PAN</td><td>{d.pan}</td></tr>}
            {d.address && <tr><td>Address</td><td>{d.address}</td></tr>}
            <tr><td>Email / Phone</td><td>{d.email} {d.phone && `· ${d.phone}`}</td></tr>
            <tr><td>Amount</td><td><b className="text-xl">{inr(d.amount)}</b> <span className="text-gray-500">(Rupees {words(Math.round(Number(d.amount)))} Only)</span></td></tr>
            <tr><td>Towards</td><td>{d.campaignTitle || "General Fund"}</td></tr>
            <tr><td>Mode</td><td className="capitalize">{d.method} {d.paymentId && `· ${d.paymentId}`} {d.utr && `· UTR ${d.utr}`}</td></tr>
            <tr><td>Status</td><td><span className={`px-2.5 py-0.5 rounded-full text-sm font-semibold ${paid ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{d.status}</span></td></tr>
          </tbody>
        </table>
        <div className="mt-8 p-4 rounded-xl bg-gray-50 text-sm text-gray-600">
          This donation is eligible for deduction under Section 80G of the Income Tax Act, 1961. 80G Reg. No.: {s.payments.org.reg80G}. {s.payments.org.reg12A && `12A: ${s.payments.org.reg12A}.`} This is a computer-generated receipt.
        </div>
        <div className="mt-10 flex justify-between items-end">
          <div className="text-xs text-gray-400">Receipt ID {d.id} · {s.contact.email}</div>
          <div className="text-center"><div className="h-10" /><div className="border-t pt-1 text-sm">{s.payments.org.signatory}</div></div>
        </div>
      </div>
    </div>
  );
}
