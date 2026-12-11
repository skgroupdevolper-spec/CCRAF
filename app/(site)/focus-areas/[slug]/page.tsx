import { all, getBy } from "@/lib/db";
import { PageBanner, CampaignCard, PostCard } from "@/components/site/Cards";
import { notFound } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/Icon";
import { safeHtml } from "@/lib/utils";
import { CheckCircle2, Heart } from "lucide-react";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) {
  const p = await getBy("programs", "slug", (await params).slug);
  return { title: p?.title, description: p?.summary };
}
export default async function Page({ params }: P) {
  const p = await getBy("programs", "slug", (await params).slug);
  if (!p) notFound();
  const [others, posts, causes] = await Promise.all([all("programs", { published: true }), all("posts", { category: p.title, published: true }, "publishedAt DESC", 3), all("campaigns", { active: true }, undefined, 3)]);
  return (
    <>
      <PageBanner title={p.title} subtitle={p.summary} image={p.image} crumbs={[{ label: "Focus Areas", href: "/focus-areas" }, { label: p.title }]} />
      <section className="container-x py-14 grid lg:grid-cols-[1fr_340px] gap-10">
        <article>
          {p.image && <img src={p.image} alt="" className="w-full aspect-video object-cover rounded-theme shadow-xl mb-8 reveal" />}
          <div className="prose-c" dangerouslySetInnerHTML={{ __html: safeHtml(p.content) }} />
          {p.highlights?.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-3 mt-8">
              {p.highlights.map((h: string, i: number) => (
                <div key={i} className="card p-4 flex gap-3 items-start reveal"><CheckCircle2 className="shrink-0" style={{ color: p.color }} /><span className="font-medium">{h}</span></div>
              ))}
            </div>
          )}
        </article>
        <aside className="space-y-5 lg:sticky lg:top-28 self-start">
          <div className="rounded-theme p-6 text-white" style={{ background: `linear-gradient(135deg, ${p.color}, var(--c-highlight))` }}>
            <Icon name={p.icon} size={34} />
            <h3 className="mt-3 text-2xl">Support this work</h3>
            <p className="text-white/85 mt-1 text-[15px]">Your gift directly funds sessions, trainings and community support.</p>
            <Link href="/donate" className="btn btn-white mt-5 w-full"><Heart size={16} className="text-primary" fill="currentColor" /> Donate</Link>
          </div>
          <div className="card p-5">
            <h4 className="font-bold mb-3">Other focus areas</h4>
            {others.filter((o) => o.id !== p.id).map((o) => (
              <Link key={o.id} href={`/focus-areas/${o.slug}`} className="flex items-center gap-3 py-2.5 hover:text-primary"><span className="w-8 h-8 rounded-lg grid place-items-center text-white" style={{ background: o.color }}><Icon name={o.icon} size={16} /></span><span className="text-[15px] font-medium">{o.title}</span></Link>
            ))}
          </div>
        </aside>
      </section>
      {posts.length > 0 && <section className="container-x pb-10"><h2 className="mb-6">Related stories</h2><div className="grid md:grid-cols-3 gap-6">{posts.map((x) => <PostCard key={x.id} p={x} />)}</div></section>}
      <section className="bg-soft py-16"><div className="container-x"><h2 className="mb-8 text-center">Causes you can support</h2><div className="grid md:grid-cols-3 gap-6">{causes.map((c) => <CampaignCard key={c.id} c={c} />)}</div></div></section>
    </>
  );
}
