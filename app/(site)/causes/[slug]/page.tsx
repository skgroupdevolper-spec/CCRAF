import RenderSections from "@/components/sections/Render";
import { templateSections } from "@/lib/pages";
import { getBy, sql } from "@/lib/db";
import { PageBanner, Progress, Pic, img } from "@/components/site/Cards";
import { notFound } from "next/navigation";
import Link from "next/link";
import { safeHtml, inr, timeAgo, fmtDate } from "@/lib/utils";
import { Heart, ShieldCheck, Receipt, Share2, Users } from "lucide-react";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) {
  const c = await getBy("campaigns", "slug", (await params).slug);
  return { title: c?.title, description: c?.summary, openGraph: { images: c?.image ? [c.image] : [] } };
}
export default async function Page({ params }: P) {
  const c = await getBy("campaigns", "slug", (await params).slug);
  if (!c) notFound();
  const donors = await sql(`SELECT name, amount, anonymous, paidAt, message FROM donations WHERE campaignId = ? AND status = 'paid' AND wallApproved = 1 ORDER BY id DESC LIMIT 8`, [c.id]);
  const count = await sql(`SELECT COUNT(*) n FROM donations WHERE campaignId = ? AND status = 'paid'`, [c.id]);
  const raised = Number(c.raised || 0) + Number(c.offlineRaised || 0);
  const amounts = (c.suggestedAmounts?.length ? c.suggestedAmounts : ["500", "1000", "2500", "5000"]) as string[];
  return (
    <>
      <PageBanner title={c.title} subtitle={c.summary} image={c.image} crumbs={[{ label: "Causes", href: "/causes" }, { label: c.title }]} />
      <section className="container-x py-12 grid lg:grid-cols-[minmax(0,1fr)_380px] gap-10 items-start">
        <article className="stick">
          <div className="rounded-theme overflow-hidden shadow-xl"><Pic src={c.image} alt={c.title} ratio="aspect-video" sizes="(max-width: 1024px) 100vw, 900px" hover={false} priority /></div>
          <div className="prose-c mt-8" dangerouslySetInnerHTML={{ __html: safeHtml(c.content) }} />
          {c.impactNote && <div className="card p-5 mt-6 border-l-4 border-primary font-semibold">💡 {c.impactNote}</div>}
        </article>
        <aside className="stick space-y-5">
          <div className="card p-6">
            <Progress raised={raised} goal={Number(c.goal || 0)} />
            <div className="flex gap-4 text-sm text-muted mt-3"><span className="flex items-center gap-1"><Users size={15} />{Number(count[0]?.n || 0)} donors</span>{c.endDate && <span>Ends {fmtDate(c.endDate)}</span>}</div>
            <div className="grid grid-cols-2 gap-2 mt-5">
              {amounts.map((a) => <Link key={a} href={`/donate?cause=${c.slug}&amount=${a}`} className="btn btn-ghost">₹{Number(a).toLocaleString("en-IN")}</Link>)}
            </div>
            <Link href={`/donate?cause=${c.slug}`} className="btn btn-primary w-full mt-3 !py-3.5"><Heart size={18} fill="currentColor" /> Donate Now</Link>
            <div className="grid grid-cols-3 gap-2 mt-5 text-[11px] text-center text-muted">
              <span><ShieldCheck className="mx-auto text-secondary mb-1" size={20} />Secure</span>
              <span><Receipt className="mx-auto text-secondary mb-1" size={20} />80G receipt</span>
              <a href={`https://wa.me/?text=${encodeURIComponent(c.title + " – please support: ")}`} target="_blank" rel="noreferrer"><Share2 className="mx-auto text-secondary mb-1" size={20} />Share</a>
            </div>
          </div>
          {donors.length > 0 && (
            <div className="card p-5">
              <h4 className="font-bold mb-3">Recent supporters</h4>
              {donors.map((d, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-black/5 last:border-0">
                  <span className="w-9 h-9 rounded-full bg-gradient-brand text-white grid place-items-center text-sm font-bold">{d.anonymous ? "♥" : String(d.name).charAt(0)}</span>
                  <span className="flex-1 text-[15px]">{d.anonymous ? "Anonymous" : d.name}<span className="block text-xs text-muted">{timeAgo(d.paidAt)}</span>{d.message && <span className="block text-sm text-muted italic line-clamp-2">“{d.message}”</span>}</span>
                  <b>{inr(d.amount)}</b>
                </div>
              ))}
            </div>
          )}
        </aside>
      </section>
      <RenderSections sections={await templateSections("cause")} />
    </>
  );
}
