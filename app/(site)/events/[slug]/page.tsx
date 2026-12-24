import RenderSections from "@/components/sections/Render";
import { templateSections } from "@/lib/pages";
import { getBy, all } from "@/lib/db";
import { PageBanner, Pic, EventCard } from "@/components/site/Cards";
import { notFound } from "next/navigation";
import { safeHtml, fmtDate } from "@/lib/utils";
import { CalendarDays, MapPin, Tag, Heart, Users, ArrowRight, Images } from "lucide-react";
import { SocialIcon } from "@/components/Social";
import Link from "next/link";

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) {
  const e = await getBy("events", "slug", (await params).slug);
  return { title: e?.title, description: e?.summary, openGraph: { images: e?.image ? [e.image] : [] } };
}

export default async function Page({ params }: P) {
  const e = await getBy("events", "slug", (await params).slug);
  if (!e || !e.published) notFound();
  const others = (await all("events", { published: true }, "date DESC", 5)).filter((x) => x.id !== e.id).slice(0, 3);
  const gallery = ((e.gallery || []) as string[]).filter((g) => g && g !== e.image);
  const url = encodeURIComponent((process.env.NEXT_PUBLIC_SITE_URL || "") + "/events/" + e.slug);
  const facts = [
    e.date && { I: CalendarDays, l: "Date", v: fmtDate(e.date) },
    e.location && { I: MapPin, l: "Location", v: e.location },
    { I: Tag, l: "Type", v: e.kind === "project" ? "Project" : "Event" },
  ].filter(Boolean) as { I: any; l: string; v: string }[];

  return (
    <>
      <PageBanner title={e.title} subtitle={e.summary} image={e.image} crumbs={[{ label: "Events & Projects", href: "/events" }, { label: e.title }]} />

      <section className="container-x py-12 md:py-16 grid lg:grid-cols-[minmax(0,1fr)_360px] gap-10 items-start">
        <article className="stick min-w-0">
          <div className="glow p-3"><div className="rounded-[22px] overflow-hidden"><Pic src={e.image} alt={e.title} ratio="aspect-[16/10]" sizes="(max-width: 1024px) 100vw, 900px" hover={false} priority /></div></div>

          <div className="mt-10">
            <span className="eyebrow-pill">{e.kind === "project" ? "About the project" : "About the event"}</span>
            <h2 className="mt-4">{e.title}</h2>
            <span className="title-line mb-6" />
            <div className="prose-c" dangerouslySetInnerHTML={{ __html: safeHtml(e.content || `<p>${e.summary || ""}</p>`) }} />
          </div>

          {gallery.length > 0 && (
            <div className="mt-12">
              <h3 className="flex items-center gap-2 text-xl mb-5"><Images className="text-primary" size={22} /> Photo gallery</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {gallery.map((g, i) => (
                  <a key={i} href={g} target="_blank" rel="noreferrer" className="glow p-2 group block">
                    <div className="rounded-[18px] overflow-hidden"><Pic src={g} alt={`${e.title} photo ${i + 1}`} ratio="aspect-[4/5]" /></div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </article>

        <aside className="stick space-y-5">
          <div className="glow p-6">
            <h3 className="text-lg mb-4">{e.kind === "project" ? "Project details" : "Event details"}</h3>
            <ul className="space-y-3">
              {facts.map(({ I, l, v }) => (
                <li key={l} className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-brand text-white grid place-items-center shrink-0"><I size={18} /></span>
                  <span><span className="block text-xs uppercase tracking-wider text-muted">{l}</span><b className="text-ink">{v}</b></span>
                </li>
              ))}
            </ul>
            {e.registrationUrl && <a href={e.registrationUrl} target="_blank" rel="noreferrer" className="btn btn-secondary w-full mt-5">Register now</a>}
            <div className="flex items-center gap-2 mt-5 pt-5 border-t border-black/5">
              <span className="text-sm text-muted mr-auto">Share</span>
              <a href={`https://wa.me/?text=${url}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="w-9 h-9 rounded-full grid place-items-center text-white bg-[#25D366]"><SocialIcon name="whatsapp" size={16} /></a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${url}`} target="_blank" rel="noreferrer" aria-label="Facebook" className="w-9 h-9 rounded-full grid place-items-center text-white bg-[#1877F2]"><SocialIcon name="facebook" size={16} /></a>
              <a href={`https://twitter.com/intent/tweet?url=${url}`} target="_blank" rel="noreferrer" aria-label="X" className="w-9 h-9 rounded-full grid place-items-center text-white bg-black"><SocialIcon name="twitter" size={16} /></a>
            </div>
          </div>

          <div className="rounded-[28px] p-6 text-white relative overflow-hidden bg-gradient-brand">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/15 blob" />
            <Heart size={30} fill="currentColor" />
            <h3 className="text-2xl mt-3 text-white">Support work like this</h3>
            <p className="text-white/85 text-[15px] mt-1">Your gift helps us reach more women, children and communities.</p>
            <Link href="/donate" className="btn btn-white w-full mt-5"><Heart size={16} className="text-primary" fill="currentColor" /> Donate now</Link>
            <Link href="/join-now" className="btn btn-outline w-full mt-2"><Users size={16} /> Volunteer with us</Link>
          </div>
        </aside>
      </section>

      {others.length > 0 && (
        <section className="bg-soft py-16">
          <div className="container-x">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div><span className="eyebrow-pill">Keep exploring</span><h2 className="mt-4">More events & projects</h2><span className="title-line" /></div>
              <Link href="/events" className="btn btn-ghost hidden sm:inline-flex">All events <ArrowRight size={16} /></Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{others.map((x) => <EventCard key={x.id} e={x} />)}</div>
          </div>
        </section>
      )}
      <RenderSections sections={(await templateSections("event")).filter((s: any) => s.type !== "events")} />
    </>
  );
}
