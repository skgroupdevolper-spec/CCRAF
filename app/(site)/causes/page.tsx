import { all } from "@/lib/db";
import { PageBanner, CampaignCard } from "@/components/site/Cards";
import Link from "next/link";
import { cx } from "@/lib/utils";
export const metadata = { title: "Support a Cause" };
export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const rows = await all("campaigns", { active: true });
  const cats = Array.from(new Set(rows.map((r) => r.category).filter(Boolean)));
  const shown = category ? rows.filter((r) => r.category === category) : rows;
  return (
    <>
      <PageBanner title="Support Transformation" subtitle="Choose a cause close to your heart. Every gift is tax-exempt under 80G and receipted instantly." crumbs={[{ label: "Causes" }]} />
      <section className="container-x py-14">
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-8 pb-1">
          <Link href="/causes" className={cx("btn !py-2 text-sm", !category ? "btn-primary" : "btn-ghost")}>All</Link>
          {cats.map((c) => <Link key={c} href={`/causes?category=${encodeURIComponent(c)}`} className={cx("btn !py-2 text-sm", category === c ? "btn-primary" : "btn-ghost")}>{c}</Link>)}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{shown.map((c) => <CampaignCard key={c.id} c={c} />)}</div>
      </section>
    </>
  );
}
