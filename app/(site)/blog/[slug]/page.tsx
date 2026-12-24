import RenderSections from "@/components/sections/Render";
import { templateSections } from "@/lib/pages";
import { all, getBy } from "@/lib/db";
import { PageBanner, PostCard, Pic, img } from "@/components/site/Cards";
import { notFound } from "next/navigation";
import { safeHtml, fmtDate } from "@/lib/utils";
import Link from "next/link";
import { SocialIcon } from "@/components/Social";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) {
  const p = await getBy("posts", "slug", (await params).slug);
  return { title: p?.seoTitle || p?.title, description: p?.seoDescription || p?.excerpt, openGraph: { images: p?.cover ? [p.cover] : [] } };
}
export default async function Page({ params }: P) {
  const p = await getBy("posts", "slug", (await params).slug);
  if (!p || !p.published) notFound();
  const related = (await all("posts", { published: true }, "publishedAt DESC", 4)).filter((x) => x.id !== p.id).slice(0, 3);
  const url = encodeURIComponent((process.env.NEXT_PUBLIC_SITE_URL || "") + "/blog/" + p.slug);
  return (
    <>
      <PageBanner title={p.title} subtitle={`${p.category || ""} · ${fmtDate(p.publishedAt)} · ${p.author || ""}`} image={p.cover} crumbs={[{ label: "Blog", href: "/blog" }, { label: p.category || "Story" }]} />
      <article className="container-x py-12 max-w-3xl">
        <div className="rounded-theme overflow-hidden shadow-xl mb-10"><Pic src={p.cover} alt={p.title} ratio="aspect-video" sizes="(max-width: 1024px) 100vw, 900px" hover={false} priority /></div>
        <div className="prose-c" dangerouslySetInnerHTML={{ __html: safeHtml(p.content) }} />
        <div className="flex flex-wrap items-center gap-2 mt-10 pt-6 border-t border-black/10">
          {(p.tags || []).map((t: string) => <span key={t} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">#{t}</span>)}
          <span className="flex-1" />
          <span className="text-sm text-muted">Share:</span>
          <a href={`https://wa.me/?text=${url}`} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-[#25D366] text-white"><SocialIcon name="whatsapp" size={16} /></a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${url}`} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-[#1877F2] text-white"><SocialIcon name="facebook" size={16} /></a>
          <a href={`https://twitter.com/intent/tweet?url=${url}`} target="_blank" rel="noreferrer" className="p-2 rounded-full bg-black text-white"><SocialIcon name="twitter" size={16} /></a>
        </div>
        <div className="card p-6 mt-10 flex flex-col sm:flex-row items-center gap-4 justify-between bg-gradient-brand text-white">
          <b className="text-lg">Inspired? Help us do more.</b>
          <Link href="/donate" className="btn btn-white">Donate now</Link>
        </div>
      </article>
      {related.length > 0 && <section className="container-x pb-16"><h2 className="mb-6">More stories</h2><div className="grid md:grid-cols-3 gap-6">{related.map((r) => <PostCard key={r.id} p={r} />)}</div></section>}
      <RenderSections sections={await templateSections("post")} />
    </>
  );
}
