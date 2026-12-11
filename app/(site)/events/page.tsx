import { all } from "@/lib/db";
import { PageBanner, EventCard } from "@/components/site/Cards";
import Link from "next/link";
import { cx } from "@/lib/utils";
export const metadata = { title: "Events & Projects" };
export default async function Page({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  const rows = await all("events", kind ? { published: true, kind } : { published: true }, "date DESC");
  return (
    <>
      <PageBanner title="Events & Projects" subtitle="Where our work comes alive — in classrooms, bastis and villages." crumbs={[{ label: "Events" }]} />
      <section className="container-x py-14">
        <div className="flex gap-2 mb-8">
          {[["", "All"], ["event", "Events"], ["project", "Projects"]].map(([k, l]) => <Link key={k} href={k ? `/events?kind=${k}` : "/events"} className={cx("btn !py-2 text-sm", (kind || "") === k ? "btn-primary" : "btn-ghost")}>{l}</Link>)}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{rows.map((e) => <EventCard key={e.id} e={e} />)}</div>
      </section>
    </>
  );
}
