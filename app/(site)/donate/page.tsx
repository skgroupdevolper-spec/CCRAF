import { all } from "@/lib/db";
import { getSettings, publicSettings } from "@/lib/settings";
import DonateForm from "@/components/site/DonateForm";
import { ShieldCheck, Receipt, Zap, Lock } from "lucide-react";
export const metadata = { title: "Donate Now" };
export default async function Page({ searchParams }: { searchParams: Promise<{ cause?: string; amount?: string }> }) {
  const sp = await searchParams;
  const s = publicSettings(await getSettings());
  const causes = (await all("campaigns", { active: true })).map((c) => ({ id: c.id, slug: c.slug, title: c.title, image: c.image, impactNote: c.impactNote, suggestedAmounts: c.suggestedAmounts }));
  return (
    <div className="relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full opacity-25 blur-3xl blob" style={{ background: "var(--c-accent)" }} />
      <div className="absolute top-60 -left-40 w-[420px] h-[420px] rounded-full opacity-20 blur-3xl blob" style={{ background: "var(--c-primary)" }} />
      <div className="container-x relative py-10 md:py-16 grid lg:grid-cols-[1fr_1.15fr] gap-10 items-start">
        <div className="lg:sticky lg:top-28">
          <span className="eyebrow">Donate</span>
          <h1 className="mt-3">Your kindness, <span className="text-gradient">their tomorrow</span></h1>
          <p className="text-lg text-muted mt-4 max-w-lg">Every rupee strengthens a young mind, empowers a woman or supports a family in crisis. Donations are eligible for tax exemption under Section 80G.</p>
          <div className="grid grid-cols-2 gap-3 mt-8 max-w-lg">
            {[[ShieldCheck, "Secure payments", "PCI-DSS via Razorpay"], [Receipt, "80G receipt", "Instant e-receipt by email"], [Zap, "UPI in seconds", "GPay, PhonePe, Paytm, BHIM"], [Lock, "Privacy first", "We never share your data"]].map(([I, t, d]: any) => (
              <div key={t} className="card p-4"><I className="text-primary" /><b className="block mt-2 text-[15px]">{t}</b><span className="text-sm text-muted">{d}</span></div>
            ))}
          </div>
        </div>
        <DonateForm s={s} causes={causes} initialCause={sp.cause} initialAmount={sp.amount ? Number(sp.amount) : undefined} />
      </div>
    </div>
  );
}
