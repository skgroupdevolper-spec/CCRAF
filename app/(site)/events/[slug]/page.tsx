import RenderSections from "@/components/sections/Render";
import { templateSections } from "@/lib/pages";
import { getBy } from "@/lib/db";
import { PageBanner, Pic, img } from "@/components/site/Cards";
import { notFound } from "next/navigation";
import { safeHtml, fmtDate } from "@/lib/utils";
import { CalendarDays, MapPin } from "lucide-react";
import Link from "next/link";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) {
  const e = await getBy("events", "slug", (await params).slug);
  return { title: e?.title, description: e?.summary };
}
export default async function Page({ params }: P) {
  const e = await getBy("events", "slug", (await params).slug);
  if (!e || !e.published) notFound();
  return (
    <>
      <PageBanner title={e.title} subtitle={e.summary} image={e.image} crumbs={[{ label: "Events & Projects", href: "/events" }, { label: e.title }]} />
      <section className="container-x py-12 max-w-4xl">
        <div className="flex flex-wrap gap-4 mb-8">
          {e.date && <span className="card px-4 py-2.5 flex items-center gap-2"><CalendarDays size={18} className="text-primary" />{fmtDate(e.date)}</span>}
          {e.location && <span className="card px-4 py-2.5 flex items-center gap-2"><MapPin size={18} className="text-primary" />{e.location}</span>}
          {e.registrationUrl && <a href={e.registrationUrl} target="_blank" rel="noreferrer" className="btn btn-primary">Register</a>}
        </div>
        <div className="rounded-theme overflow-hidden shadow-xl mb-8"><Pic src={e.image} alt={e.title} ratio="aspect-video" hover={false} priority /></div>
        <div className="prose-c" dangerouslySetInnerHTML={{ __html: safeHtml(e.content) }} />
        {e.gallery?.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-10">
            {e.gallery.map((g: string, i: number) => <a key={i} href={g} target="_blank" rel="noreferrer" className="group"><Pic src={g} ratio="aspect-square" className="rounded-xl" /></a>)}
          </div>
        )}
        <div className="mt-10 text-center"><Link href="/donate" className="btn btn-primary">Support projects like this</Link></div>
      </section>
      <RenderSections sections={await templateSections("event")} />
    </>
  );
}
