import { all } from "@/lib/db";
import { PageBanner, PostCard } from "@/components/site/Cards";
import Link from "next/link";
import { cx } from "@/lib/utils";
export const metadata = { title: "Blog & Stories" };
export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const { category, q } = await searchParams;
  const cats = await all("categories", { type: "post" });
  let rows = await all("posts", { published: true }, "publishedAt DESC");
  if (category) rows = rows.filter((r) => r.category === category);
  if (q) rows = rows.filter((r) => (r.title + " " + r.excerpt).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageBanner title="Insights & Stories" subtitle="Field notes, learnings and stories of change." crumbs={[{ label: "Blog" }]} />
      <section className="container-x py-14">
        <form className="mb-6 max-w-md"><input name="q" defaultValue={q} placeholder="Search stories…" className="input" /></form>
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-8 pb-1">
          <Link href="/blog" className={cx("btn !py-2 text-sm", !category ? "btn-primary" : "btn-ghost")}>All</Link>
          {cats.map((c) => <Link key={c.id} href={`/blog?category=${encodeURIComponent(c.name)}`} className={cx("btn !py-2 text-sm", category === c.name ? "btn-primary" : "btn-ghost")}>{c.name}</Link>)}
        </div>
        {rows.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{rows.map((p) => <PostCard key={p.id} p={p} />)}</div> : <p className="text-muted">No stories found.</p>}
      </section>
    </>
  );
}
