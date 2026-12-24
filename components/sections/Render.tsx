import Link from "next/link";
import Img from "../Img";
import { fetchYouTube } from "@/lib/youtube";
import { ArrowRight, Heart, Play, Quote as QuoteIcon, Download, ChevronDown, Phone, Mail, MapPin, Megaphone, CalendarDays, Newspaper } from "lucide-react";
import { publicSettings } from "@/lib/settings";
import DonateForm from "../site/DonateForm";
import InstagramFeed from "../site/InstagramFeed";
import { SocialIcon } from "../Social";
import { all, sql } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { activeAnnouncements } from "@/lib/queries";
import { safeHtml, youtubeEmbed, fmtDate, cx, timeAgo } from "@/lib/utils";
import ReelSlider from "../site/ReelSlider";
import PartnerShowcase from "../site/PartnerShowcase";
import TestimonialCards from "../site/TestimonialCards";
import UpcomingEvent from "../site/UpcomingEvent";
import { SectionHead, CampaignCard, PostCard, EventCard, ProgramCard, PageBanner, Pic, img } from "../site/Cards";
import Icon from "../Icon";
import Counter from "./Counter";
import { WordRotator, Slideshow, Carousel, Ring, GroupTabs } from "../site/Fx";
import Hero3DLoader from "./Hero3DLoader";
import NewsletterForm from "../site/NewsletterForm";
import SmartForm from "../site/Forms";
import Publications from "../site/Publications";

type Sec = { type: string; props: Record<string, any> };
export type Query = Record<string, string | undefined>;

const BG: Record<string, string> = {
  default: "", soft: "bg-soft", surface: "bg-surface", primary: "bg-primary text-white", secondary: "bg-secondary text-white",
  accent: "bg-accent text-white", gradient: "bg-gradient-brand text-white", dark: "bg-[#141024] text-white", custom: "",
};
const PAD: Record<string, string> = { normal: "py-16 md:py-24", compact: "py-10 md:py-14", large: "py-24 md:py-32", none: "" };
const WIDTH: Record<string, string> = { normal: "container-x", narrow: "container-x !max-w-3xl", wide: "container-x !max-w-[1440px]", full: "px-4 md:px-8" };
const OVERLAY: Record<string, string> = { light: "bg-white/70", dark: "bg-black/55", brand: "bg-gradient-brand opacity-80" };
const FULL_BLEED = ["hero", "slider", "whatsNew", "spacer", "cta", "pageBanner", "parallax"];

export default async function RenderSections({ sections, query = {}, page = "" }: { sections: Sec[]; query?: Query; page?: string }) {
  let list = (sections || []).filter((s) => s && !s.props?.hidden);
  if (list.some((s) => s.type === "upcomingEvent")) {
    // the promotion disappears completely (no empty band) when no upcoming event is promoted
    const today = new Date().toISOString().slice(0, 10);
    const n = await sql(`SELECT COUNT(*) AS n FROM events WHERE published = 1 AND promote = 1 AND date >= ?`, [today]).then((r: any) => Number(r[0]?.n || 0)).catch(() => 0);
    if (!n) list = list.filter((s) => s.type !== "upcomingEvent");
  }
  return (
    <>
      {list.map((s, i) => (
        <SectionShell key={i} s={s}>
          <SafeSection s={s} q={query} page={page} />
        </SectionShell>
      ))}
    </>
  );
}

function SectionShell({ s, children }: { s: Sec; children: React.ReactNode }) {
  const p = s.props || {};
  const hide = p.hideOn === "mobile" ? "hidden md:block" : p.hideOn === "desktop" ? "md:hidden" : "";
  const style: React.CSSProperties = {};
  if (p.bg === "custom" && p.bgColor) style.background = p.bgColor;
  if (p.textColor) style.color = p.textColor;
  const bgImg = p.bgImage ? (
    <>
      <Img src={p.bgImage} alt="" sizes="100vw" className="absolute inset-0 w-full h-full object-cover" />
      {p.overlay && p.overlay !== "none" && <div className={cx("absolute inset-0", OVERLAY[p.overlay])} />}
    </>
  ) : null;
  const alignLeft = cx(p.align === "left" && "sec-left", p.titleSize && p.titleSize !== "normal" && `sec-t-${p.titleSize}`, p.cardStyle && p.cardStyle !== "default" && `cards-${p.cardStyle}`, p.animation && p.animation !== "rise" && `anim-${p.animation}`);
  const divider = p.divider && p.divider !== "none" ? <Divider kind={p.divider} /> : null;
  if (FULL_BLEED.includes(s.type))
    return <div id={p.anchor || undefined} className={cx("relative", hide, alignLeft, p.customClass)} style={style}>{bgImg}<div className="relative">{children}</div></div>;
  const boxed = !!p.radius;
  const inner = (
    <section id={p.anchor || undefined} className={cx("relative overflow-hidden", BG[p.bg || "default"], PAD[p.padding || "normal"], boxed && "rounded-[32px]", alignLeft, p.customClass)} style={style}>
      {bgImg}
      <div className={cx("relative", WIDTH[p.width || "normal"], divider && "pb-6 md:pb-10")}>{children}</div>
      {divider}
    </section>
  );
  return boxed ? <div className={cx("container-x py-4", hide)}>{inner}</div> : <div className={hide}>{inner}</div>;
}

function Divider({ kind }: { kind: string }) {
  const d = kind === "curve" ? "M0 60V40Q720 -20 1440 40V60z" : kind === "slant" ? "M0 60L1440 0V60z" : "M0 60V30C240 0 480 0 720 22s480 38 720 8v30z";
  return <svg aria-hidden className="absolute bottom-0 inset-x-0 w-full h-8 md:h-12 text-bg pointer-events-none" viewBox="0 0 1440 60" preserveAspectRatio="none" fill="currentColor"><path d={d} /></svg>;
}


// If one section fails (bad data, a service down), it is skipped and logged — the rest of the page still loads.
async function SafeSection(props: { s: Sec; q: Query; page?: string }) {
  try { return await Section(props); }
  catch (e) { console.error(`[section ${props.s?.type}]`, e); return null; }
}

async function Section({ s, q, page = "" }: { s: Sec; q: Query; page?: string }) {
  const p = s.props || {};
  const light = ["primary", "secondary", "accent", "gradient", "dark"].includes(p.bg) || !!p.bgImage;
  switch (s.type) {
    case "hero": {
      const settings = await getSettings();
      const show3D = p.show3D === true && settings.theme.enable3D;
      const slides = [p.image, ...((Array.isArray(p.images) ? p.images : []) as string[])].filter(Boolean);
      return (
        <section className="relative overflow-hidden hero-bg">
          <div className="container-x relative grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 lg:gap-14 items-center pt-10 pb-14 md:pt-14 md:pb-20">
            <div className="relative z-10 max-w-xl">
              {p.eyebrow && <span className="eyebrow-pill">{p.eyebrow}</span>}
              <h1 className="mt-5 hero-title">{p.title} {(p.highlight || (p.words || []).length > 0) && <WordRotator words={[p.highlight, ...((Array.isArray(p.words) ? p.words : []) as string[])].filter(Boolean)} />}</h1>
              {p.subtitle && <p className="mt-5 text-lg text-muted leading-relaxed">{p.subtitle}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {p.primaryLabel && <Link href={p.primaryHref || "/donate"} className="btn btn-primary !px-7 !py-3.5 text-base"><Heart size={18} fill="currentColor" />{p.primaryLabel}</Link>}
                {p.secondaryLabel && <Link href={p.secondaryHref || "/about-us"} className="btn btn-ghost !px-7 !py-3.5 text-base">{p.secondaryLabel} <ArrowRight size={18} /></Link>}
              </div>
              <ul className="mt-8 grid sm:grid-cols-3 gap-3 text-sm">
                {[["80G tax benefit", "on every donation"], ["Instant e-receipt", "by email"], ["UPI & cards", "secure payments"]].map(([t, d]) => (
                  <li key={t} className="flex items-start gap-2"><span className="mt-1 w-4 h-4 rounded-full bg-secondary/15 text-secondary grid place-items-center text-[10px] font-bold">✓</span><span><b className="block text-ink">{t}</b><span className="text-muted">{d}</span></span></li>
                ))}
              </ul>
            </div>
            <div className="relative">
              {show3D && <div className="absolute -inset-4 z-0 pointer-events-none hidden lg:block"><Hero3DLoader /></div>}
              <div className="relative z-10 rounded-[28px] overflow-hidden shadow-[0_30px_60px_-30px_rgba(0,0,0,.45)]">
                <Slideshow images={slides} alt={p.title} />
              </div>
              <div className="hidden md:flex absolute z-20 -bottom-5 left-6 right-6 justify-between gap-3">
                <span className="card px-4 py-2.5 flex items-center gap-2.5 text-sm"><span className="w-8 h-8 rounded-full bg-secondary/12 text-secondary grid place-items-center"><Icon name="Brain" size={16} /></span><span><b className="block leading-tight">Mental health</b><span className="text-muted text-xs">schools & communities</span></span></span>
                <span className="card px-4 py-2.5 flex items-center gap-2.5 text-sm"><span className="w-8 h-8 rounded-full bg-accent/12 text-accent grid place-items-center"><Icon name="HeartHandshake" size={16} /></span><span><b className="block leading-tight">Women first</b><span className="text-muted text-xs">skills & justice</span></span></span>
              </div>
            </div>
          </div>
          {p.showStats !== false && <HeroStats />}
        </section>
      );
    }
    case "slider": {
      const slides = (Array.isArray(p.slides) ? p.slides : []) as any[];
      return (
        <section className="relative">
          <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar">
            {slides.map((sl, i) => (
              <div key={i} className="relative snap-center shrink-0 w-full h-[60vh] min-h-[380px]">
                <div className="absolute inset-0 bg-[#1b1430]" /><Img src={img(sl.image)} alt={sl.title} priority={i === 0} sizes="100vw" className="absolute inset-0 w-full h-full object-contain" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/10" />
                <div className="container-x relative h-full flex flex-col justify-center text-white">
                  <h1 className="max-w-2xl">{sl.title}</h1>
                  {sl.text && <p className="mt-4 max-w-xl text-lg text-white/85">{sl.text}</p>}
                  {sl.href && <Link href={sl.href} className="btn btn-primary mt-7 self-start">{sl.button || "Know more"} <ArrowRight size={16} /></Link>}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }
    case "whatsNew": {
      const [anns, posts, events] = await Promise.all([activeAnnouncements(), all("posts", { published: true }, "publishedAt DESC", 2), all("events", { published: true }, "date DESC", 2)]);
      type It = { kind: string; color: string; icon: React.ReactNode; date: string; title: string; text: string; href: string; cta: string };
      const items: It[] = [
        ...anns.filter((a) => a.display !== "ticker").slice(0, 1).map((a) => ({ kind: "Announcement", color: "var(--c-accent)", icon: <Megaphone size={15} />, date: fmtDate(a.createdAt), title: a.title, text: a.message || "", href: a.ctaUrl || "/updates", cta: a.ctaText || "Learn more" })),
        ...events.map((e) => ({ kind: e.kind === "project" ? "Project" : "Event", color: "var(--c-secondary)", icon: <CalendarDays size={15} />, date: fmtDate(e.date), title: e.title, text: e.summary || "", href: `/events/${e.slug}`, cta: "View details" })),
        ...posts.map((x) => ({ kind: "Story", color: "var(--c-highlight)", icon: <Newspaper size={15} />, date: fmtDate(x.publishedAt), title: x.title, text: x.excerpt || "", href: `/blog/${x.slug}`, cta: "Read story" })),
      ].slice(0, 4);
      if (!items.length) return null;
      return (
        <section className="container-x py-12 md:py-16">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <span className="eyebrow-pill">Latest from CCRAF</span>
              <h2 className="mt-3 text-2xl md:text-3xl">{p.title || "What's new"}</h2>
              <p className="text-muted mt-1">Announcements, upcoming events and new stories from our work.</p>
            </div>
            <Link href="/updates" className="btn btn-ghost !py-2.5 text-sm">See all updates <ArrowRight size={15} /></Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {items.map((it, i) => (
              <Link key={i} href={it.href} className="group card p-5 flex flex-col hover:-translate-y-1 hover:shadow-lg transition border-t-4" style={{ borderTopColor: it.color }}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider" style={{ color: it.color }}>{it.icon}{it.kind}</span>
                  {it.date && <span className="text-muted">{it.date}</span>}
                </div>
                <h3 className="mt-3 text-[1.02rem] leading-snug">{it.title}</h3>
                {it.text && <p className="mt-2 text-sm text-muted line-clamp-3 flex-1">{it.text}</p>}
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">{it.cta} <ArrowRight size={14} className="group-hover:translate-x-1 transition" /></span>
              </Link>
            ))}
          </div>
        </section>
      );
    }
    case "stats": {
      const stats = await all("stats");
      const colors = ["var(--c-primary)", "var(--c-accent)", "var(--c-secondary)", "var(--c-highlight)"];
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {stats.map((st, i) => (
              <details key={st.id} className="glow p-5 md:p-7 reveal group cursor-pointer overflow-hidden" style={{ transitionDelay: `${i * 80}ms` }}>
                <summary className="list-none">
                  <span className="w-12 h-12 rounded-2xl grid place-items-center text-white mb-4 mx-auto" style={{ background: colors[i % 4] }}><Icon name={st.icon} size={22} /></span>
                  <Ring value={Number(st.value)} suffix={st.suffix} color={colors[i % 4]} size={130} />
                  <div className={cx("mt-3 text-center text-[14px] md:text-[15px] font-medium", light ? "text-ink/80" : "text-muted")}>{st.label}</div>
                </summary>
                {st.detail && <p className="mt-3 text-sm text-muted border-t border-black/5 pt-3">{st.detail}</p>}
              </details>
            ))}
          </div>
        </>
      );
    }
    case "focusAreas": {
      const rows = await all("programs", { published: true });
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6 text-ink">
            {rows.map((r, i) => <ProgramCard key={r.id} p={r} i={i} />)}
            <Link href="/donate" className="group relative rounded-[28px] p-7 overflow-hidden text-white flex flex-col justify-between reveal min-h-[340px] hover:-translate-y-1 transition shadow-lg">
              <Img src={p.donateImage || "https://ccraf.com/wp-content/uploads/2026/05/IMG_9031-scaled.jpg"} alt="" sizes="(max-width: 1024px) 100vw, 33vw" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(160deg, color-mix(in srgb, var(--c-primary) 82%, transparent) 0%, color-mix(in srgb, var(--c-accent) 70%, transparent) 50%, color-mix(in srgb, var(--c-highlight) 88%, transparent) 100%)" }} />
              <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-white/15 blob" />
              <span className="relative w-14 h-14 rounded-2xl bg-white/20 backdrop-blur grid place-items-center"><Heart size={28} fill="currentColor" /></span>
              <div className="relative"><h3 className="text-2xl">Fuel all five programmes</h3><p className="text-white/85 mt-2">A general gift goes where it is needed most.</p><span className="btn btn-white mt-5">Donate now</span></div>
            </Link>
          </div>
        </>
      );
    }
    case "campaigns": {
      let rows = await all("campaigns", { active: true }, undefined, Number(p.limit) || 6);
      if (p.featuredOnly) rows = rows.filter((r) => r.featured);
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          {p.layout === "grid" ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-ink">{rows.map((c) => <CampaignCard key={c.id} c={c} />)}</div>
            : <div className="text-ink"><Carousel>{rows.map((c) => <CampaignCard key={c.id} c={c} />)}</Carousel></div>}
          <div className="text-center mt-8"><Link href="/causes" className="btn btn-ghost">View all causes <ArrowRight size={16} /></Link></div>
        </>
      );
    }
    case "donateStrip": {
      const st = await getSettings();
      return (
        <div className="rounded-theme p-6 md:p-10 bg-gradient-brand text-white grid md:grid-cols-[minmax(0,1fr)_auto] gap-6 items-center reveal">
          <div><h2>{p.title || "Make a difference today"}</h2>{p.subtitle && <p className="mt-2 text-white/85">{p.subtitle}</p>}</div>
          <div className="flex flex-wrap gap-2">
            {st.payments.presetAmounts.map((a) => <Link key={a} href={`/donate?amount=${a}`} className="btn btn-white">₹{Number(a).toLocaleString("en-IN")}</Link>)}
            <Link href="/donate" className="btn btn-outline">Other</Link>
          </div>
        </div>
      );
    }
    case "posts": {
      const where: any = { published: true };
      if (p.category) where.category = p.category;
      const rows = await all("posts", where, "publishedAt DESC", Number(p.limit) || 3);
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} center={false} action={{ label: "All stories", href: "/blog" }} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-ink">{rows.map((r) => <PostCard key={r.id} p={r} />)}</div>
        </>
      );
    }
    case "events": {
      const rows = await all("events", { published: true }, "date DESC", Number(p.limit) || 4);
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} center={false} action={{ label: "All events", href: "/events" }} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 text-ink">{rows.map((r) => <EventCard key={r.id} e={r} />)}</div>
        </>
      );
    }
    case "upcomingEvent": {
      const today = new Date().toISOString().slice(0, 10);
      const rows = await sql(`SELECT id, slug, title, date, time, location, summary, image, promoBanner, promoTagline, registrationUrl FROM events WHERE published = 1 AND promote = 1 AND date >= ? ORDER BY date ASC LIMIT 5`, [today]).catch(() => []);
      if (!rows.length) return null;
      return <UpcomingEvent heading={p.heading || "Upcoming event"} events={rows.map((r: any) => ({ id: r.id, slug: String(r.slug), title: String(r.title), date: r.date ? String(r.date) : "", time: r.time || "", location: r.location || "", summary: r.summary || "", tagline: r.promoTagline || "", banner: r.promoBanner || r.image || "", registrationUrl: r.registrationUrl || "" }))} />;
    }
    case "testimonials": {
      const rows = await all("testimonials");
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <TestimonialCards items={rows.map((t) => ({ id: t.id, name: String(t.name || ""), role: t.role || "", quote: String(t.quote || ""), photo: t.photo || "", icon: t.icon || "" }))} />
        </>
      );
    }
    case "partners": {
      // Only public organisation details are shown — never contact names, phone numbers or emails.
      const approved = (await sql(`SELECT id, organization, photo, details FROM applications WHERE kind = 'partner' AND published = 1 ORDER BY id DESC`)).map((a: any) => {
        let d: any = {}; try { d = JSON.parse(a.details || "{}"); } catch {}
        const areas = d["You may select more than one"] || d.interests;
        return { id: "app" + a.id, name: String(a.organization || ""), logo: a.photo || "", url: d["Website / Social Media Link"] || d.website || "",
          category: d["Type of Organization"] || d.orgType || "", areas: Array.isArray(areas) ? areas : typeof areas === "string" && areas ? areas.split(/,\s*/) : [] };
      });
      const rows = [...(await all("partners")).map((r) => ({ id: "p" + r.id, name: String(r.name || ""), logo: r.logo || "", url: r.url || "", category: r.category || "", since: r.since ? String(r.since) : "", about: r.about || "", areas: String(r.areas || "").split(",").map((x: string) => x.trim()).filter(Boolean) })), ...approved].filter((r) => r.name);
      const onPartnerPage = page === "join-as-a-partner" || page === "partners";
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <PartnerShowcase partners={rows} showJoin={page !== "join-as-a-partner"} showAll={!onPartnerPage} />
        </>
      );
    }
    case "team": {
      const rows = await all("team", p.group ? { groupName: p.group } : undefined);
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <TeamGrid rows={rows} />
        </>
      );
    }
    case "gallery": {
      const rows = await all("gallery", p.album ? { album: p.album } : { kind: "image" }, undefined, Number(p.limit) || 8);
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {rows.filter((r) => r.kind === "image").map((r) => (
              <figure key={r.id} className="rounded-theme overflow-hidden reveal group bg-white shadow-sm cursor-zoom-in"><Pic src={r.url} alt={r.title} sizes="(max-width: 768px) 50vw, 25vw" /></figure>
            ))}
          </div>
        </>
      );
    }
    case "publications": {
      const rows = await all("publications", p.kind ? { kind: p.kind } : undefined, "date DESC", Number(p.limit) || 60);
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <PublicationGrid rows={rows} showFilters={!p.kind} />
        </>
      );
    }
    case "faq": {
      const rows = await all("faqs");
      return (
        <div className="max-w-3xl mx-auto">
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className="space-y-3 text-ink">
            {rows.map((f) => (
              <details key={f.id} className="card p-5 group reveal">
                <summary className="list-none flex justify-between items-center gap-4 cursor-pointer font-semibold font-head">{f.question}<ChevronDown className="shrink-0 group-open:rotate-180 transition text-primary" /></summary>
                <p className="mt-3 text-muted">{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
      );
    }
    case "pageBanner":
      return <PageBanner title={p.title || ""} subtitle={p.subtitle} image={p.image} crumbs={p.title ? [{ label: p.title }] : undefined} />;
    case "timeline": {
      const items = (Array.isArray(p.items) ? p.items : []) as any[];
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <ol className="relative max-w-3xl mx-auto">
            <span className="absolute left-[22px] md:left-1/2 top-0 bottom-0 w-1 rounded bg-gradient-to-b from-primary via-accent to-highlight md:-translate-x-1/2" />
            {items.map((it, i) => (
              <li key={i} className={cx("relative pl-16 md:pl-0 pb-10 md:w-1/2 reveal", i % 2 ? "md:ml-auto md:pl-12" : "md:pr-12 md:text-right")}>
                <span className={cx("absolute left-0 top-0 w-12 h-12 rounded-full bg-gradient-brand text-white grid place-items-center font-head font-bold text-xs shadow-lg", i % 2 ? "md:-left-6" : "md:left-auto md:-right-6")}>{String(it.year).slice(-4)}</span>
                <div className="card p-5 text-ink">
                  <div className="text-xs font-bold text-primary">{it.year}</div>
                  <h3 className="mt-1">{it.title}</h3>
                  {it.text && <p className="text-muted mt-1 text-[15px]">{it.text}</p>}
                </div>
              </li>
            ))}
          </ol>
        </>
      );
    }
    case "causesList": {
      const rows = await all("campaigns", { active: true });
      const cats = Array.from(new Set(rows.map((r) => r.category).filter(Boolean))) as string[];
      const shown = q.category ? rows.filter((r) => r.category === q.category) : rows;
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          {p.showFilters !== false && <Filters base="" param="category" current={q.category} options={cats.map((c) => [c, c])} />}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-ink">{shown.map((c) => <CampaignCard key={c.id} c={c} />)}</div>
        </>
      );
    }
    case "postsList": {
      const cats = await all("categories", { type: "post" });
      let rows = await all("posts", { published: true }, "publishedAt DESC");
      const cat = p.category || q.category;
      if (cat) rows = rows.filter((r) => r.category === cat);
      if (q.q) rows = rows.filter((r) => (r.title + " " + r.excerpt).toLowerCase().includes(String(q.q).toLowerCase()));
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          {p.showSearch !== false && <form className="mb-6 max-w-md"><input name="q" defaultValue={q.q} placeholder="Search stories…" className="input" /></form>}
          {p.showFilters !== false && !p.category && <Filters base="" param="category" current={q.category} options={cats.map((c) => [c.name, c.name])} />}
          {rows.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-ink">{rows.map((r) => <PostCard key={r.id} p={r} />)}</div> : <p className="text-muted">No stories found.</p>}
        </>
      );
    }
    case "eventsList": {
      const kind = p.kind || q.kind;
      const rows = await all("events", kind ? { published: true, kind } : { published: true }, "date DESC");
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          {p.showFilters !== false && !p.kind && <Filters base="" param="kind" current={q.kind} options={[["event", "Events"], ["project", "Projects"]]} />}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-ink">{rows.map((e) => <EventCard key={e.id} e={e} />)}</div>
        </>
      );
    }
    case "teamGroups": {
      const rows = await all("team");
      const ORDER = ["Founder", "Advisory Team", "Core Team", "Resource Person"];
      const wanted = (Array.isArray(p.groups) ? p.groups : []).filter(Boolean) as string[];
      const groups = (wanted.length ? wanted : Array.from(new Set([...ORDER, ...rows.map((r) => r.groupName)]))).filter((g) => rows.some((r) => r.groupName === g));
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <GroupTabs groups={groups}>
            <div className="space-y-14">
              {groups.map((g) => (
                <div key={g} data-group={g}><h2 className="mb-8 text-center"><span className="text-gradient">{g === "Resource Person" ? "Resource Persons" : g}</span></h2><TeamGrid rows={rows.filter((r) => r.groupName === g)} /></div>
              ))}
            </div>
          </GroupTabs>
        </>
      );
    }
    case "mediaGallery": {
      const rows = await all("gallery");
      const images = rows.filter((r) => r.kind === "image"), videos = rows.filter((r) => r.kind === "video"), press = rows.filter((r) => r.kind === "press");
      return (
        <div className="space-y-16">
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          {p.showVideos !== false && videos.some((v) => youtubeEmbed(v.url)) && (
            <div><h2 className="mb-6">Featured videos</h2>
              <ReelSlider brand="youtube" reels={videos.map((v) => ({ v, id: (youtubeEmbed(v.url) || "").match(/embed\/([\w-]{11})/)?.[1] })).filter((x) => x.id).map(({ v, id }) => ({ key: String(v.id), yt: id!, caption: v.title, link: `https://www.youtube.com/watch?v=${id}` }))} />
            </div>
          )}
          {p.showPhotos !== false && images.length > 0 && (
            <div><h2 className="mb-6">Photo gallery</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((r) => <figure key={r.id} className="rounded-theme overflow-hidden group relative reveal bg-white shadow-sm cursor-zoom-in flex flex-col"><Pic src={r.url} alt={r.title} sizes="(max-width: 768px) 50vw, 25vw" />{r.title && <figcaption className="px-3 py-2.5 text-sm text-muted leading-snug" title={r.title}><span className="line-clamp-2">{r.title}</span></figcaption>}</figure>)}
              </div>
            </div>
          )}
          {p.showPress !== false && press.length > 0 && (
            <div><h2 className="mb-6">In the news</h2>
              <div className="grid md:grid-cols-2 gap-4 text-ink">{press.map((x) => <a key={x.id} href={x.url} target="_blank" rel="noreferrer" className="card p-5 flex justify-between gap-4 hover:text-primary"><span><b>{x.title}</b><span className="block text-sm text-muted">{x.caption}</span></span><ArrowRight size={18} /></a>)}</div>
            </div>
          )}
        </div>
      );
    }
    case "jobsList": {
      const kind = p.kind || q.type;
      const rows = await all("jobs", kind ? { active: true, kind } : { active: true });
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className="grid gap-10 text-ink">
            <div className="grid md:grid-cols-2 gap-4 items-start">
              {rows.length === 0 && <p className="text-muted">No open positions right now — send us a general application.</p>}
              {rows.map((j) => (
                <details key={j.id} className="card p-6 group reveal">
                  <summary className="list-none cursor-pointer flex items-start justify-between gap-4">
                    <span>
                      <span className="text-xs font-bold uppercase tracking-wider text-secondary">{j.kind}</span>
                      <h3 className="mt-1">{j.title}</h3>
                      <span className="flex gap-4 text-sm text-muted mt-1"><span className="flex items-center gap-1"><MapPin size={14} />{j.location}</span></span>
                      <p className="text-muted mt-2">{j.summary}</p>
                    </span>
                    <ChevronDown className="shrink-0 group-open:rotate-180 transition text-primary" />
                  </summary>
                  <div className="prose-c mt-4 pt-4 border-t border-black/5" dangerouslySetInnerHTML={{ __html: safeHtml(j.description) }} />
                  {p.showForm !== false && <a href="#apply" className="btn btn-primary mt-2">Apply now</a>}
                </details>
              ))}
            </div>
            {p.showForm !== false && (
              <div id="apply" className="card p-6 md:p-10 scroll-mt-28 w-full">
                <div className="text-center max-w-2xl mx-auto mb-8">
                  <span className="eyebrow-pill">Apply</span>
                  <h2 className="mt-3">Apply now</h2>
                  <p className="text-muted mt-2">Tell us about yourself and we&apos;ll be in touch.</p>
                </div>
                <SmartForm kind={(q.type === "Internship" ? "internship" : p.formKind || "career") as any} />
              </div>
            )}
          </div>
        </>
      );
    }
    case "getInvolved": {
      const kind = (["volunteer", "partner", "internship"].includes(String(q.type)) ? q.type : "volunteer") as any;
      const WAYS = [
        { k: "volunteer", t: "Volunteer", d: "Give your time and skills at sessions, drives and events.", i: "Users" },
        { k: "partner", t: "Partner With Us", d: "CSR, institutions and NGOs — scale what works together.", i: "Handshake" },
        { k: "internship", t: "Internship", d: "Hands-on learning for students of any discipline.", i: "GraduationCap" },
      ];
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className="grid md:grid-cols-4 gap-5 text-ink">
            {WAYS.map((w) => (
              <Link key={w.k} href={`?type=${w.k}#form`} scroll={false} className={cx("card p-6 tilt", kind === w.k && "ring-2 ring-primary")}>
                <span className="w-12 h-12 rounded-2xl bg-primary/10 text-primary grid place-items-center"><Icon name={w.i} /></span>
                <h3 className="mt-4">{w.t}</h3><p className="text-muted text-[15px] mt-1">{w.d}</p>
              </Link>
            ))}
            <Link href="/donate" className="rounded-theme p-6 bg-gradient-brand text-white tilt">
              <span className="w-12 h-12 rounded-2xl bg-white/20 grid place-items-center"><Heart fill="currentColor" /></span>
              <h3 className="mt-4">Donate</h3><p className="text-white/85 text-[15px] mt-1">Fund sessions, skills and care.</p>
            </Link>
          </div>
          <div id="form" className="card p-6 md:p-10 mt-10 max-w-3xl mx-auto scroll-mt-28 text-ink">
            <h2 className="mb-6">{kind === "partner" ? "Partner with us" : `Join as ${kind === "internship" ? "an intern" : "a volunteer"}`}</h2>
            <SmartForm kind={kind} />
          </div>
        </>
      );
    }
    case "contactInfo": {
      const st = await getSettings();
      const items = [
        { i: "Phone", l: "Call us", v: st.contact.phone, h: `tel:${String(st.contact.phone || "").replace(/[^\d+]/g, "")}` },
        { i: "Mail", l: "Email", v: st.contact.email, h: `mailto:${st.contact.email}` },
        { i: "MapPin", l: "Corporate office", v: st.contact.address },
        ...((st.contact as any).address2 ? [{ i: "Building2", l: "Field office / Centre", v: (st.contact as any).address2 }] : []),
        { i: "CalendarDays", l: "Hours", v: st.contact.hours },
      ];
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className="grid lg:grid-cols-[400px_minmax(0,1fr)] gap-8 text-ink items-start">
            <div className="space-y-4 stick">
              {items.map((it) => (
                <a key={it.l} href={it.h} className="card p-5 flex gap-4 items-start tilt">
                  <span className="w-12 h-12 rounded-2xl bg-gradient-brand text-white grid place-items-center shrink-0"><Icon name={it.i} size={20} /></span>
                  <span><span className="text-sm text-muted">{it.l}</span><b className="block">{it.v}</b></span>
                </a>
              ))}
              <a href={`https://wa.me/${st.contact.whatsapp}`} target="_blank" rel="noreferrer" className="btn w-full text-white" style={{ background: "#25D366" }}><SocialIcon name="whatsapp" /> Chat on WhatsApp</a>
            </div>
            <div className="card p-6 md:p-10"><h2 className="mb-6">Send us a message</h2><SmartForm kind="contact" /></div>
          </div>
          {p.showMap !== false && st.contact.mapEmbed && <iframe src={st.contact.mapEmbed} className="w-full h-[380px] rounded-theme border-0 mt-8" loading="lazy" title="map" />}
        </>
      );
    }
    case "updatesFeed": {
      const [notifs, anns] = await Promise.all([all("notifications", { audience: "public" }, "id DESC", Number(p.limit) || 30), activeAnnouncements()]);
      return (
        <div className="max-w-3xl mx-auto text-ink">
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className="card p-5 mb-8 flex flex-col sm:flex-row items-center gap-4 justify-between"><b>Get updates by email</b><NewsletterForm /></div>
          {anns.filter((a) => a.display !== "ticker").map((a) => (
            <Link key={"a" + a.id} href={a.ctaUrl || "#"} className="card overflow-hidden flex mb-4 tilt">
              {a.image && <Img src={a.image} alt="" sizes="160px" className="w-28 md:w-40 object-contain bg-white" />}
              <div className="p-5"><span className="text-xs font-bold uppercase text-accent flex items-center gap-1"><Megaphone size={13} /> Announcement</span><h3 className="mt-1">{a.title}</h3>{a.message && <p className="text-muted text-[15px] mt-1">{a.message}</p>}</div>
            </Link>
          ))}
          <ol className="relative border-l-2 border-primary/20 ml-3 mt-8 space-y-6">
            {notifs.map((n) => (
              <li key={n.id} className="pl-6 relative">
                <span className="absolute -left-[13px] top-1 w-6 h-6 rounded-full bg-gradient-brand text-white grid place-items-center"><Icon name={n.kind === "donation" ? "Heart" : "Bell"} size={12} /></span>
                <div className="text-xs text-muted">{timeAgo(n.createdAt)}</div>
                <h3 className="text-lg">{n.link ? <Link href={n.link} className="hover:text-primary">{n.title}</Link> : n.title}</h3>
                {n.body && <p className="text-muted">{n.body}</p>}
              </li>
            ))}
          </ol>
        </div>
      );
    }
    case "donateForm": {
      const st = publicSettings(await getSettings());
      const causes = (await all("campaigns", { active: true })).map((c) => ({ id: c.id, slug: c.slug, title: c.title, image: c.image, impactNote: c.impactNote, suggestedAmounts: c.suggestedAmounts }));
      const TRUST = [["ShieldCheck", "Secure payments", "PCI-DSS via Razorpay"], ["FileText", "80G receipt", "Instant e-receipt by email"], ["Sparkles", "UPI in seconds", "GPay, PhonePe, Paytm, BHIM"], ["Eye", "Privacy first", "We never share your data"]];
      return (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-10 items-start">
          <div className="stick">
            {p.eyebrow && <span className="eyebrow-pill">{p.eyebrow}</span>}
            <h1 className="mt-3">{p.title} {p.highlight && <span className="text-gradient">{p.highlight}</span>}</h1>
            {p.subtitle && <p className="text-lg text-muted mt-4 max-w-lg">{p.subtitle}</p>}
            {p.showTrust !== false && (
              <div className="grid grid-cols-2 gap-3 mt-8 max-w-lg text-ink">
                {TRUST.map(([i, t, d]) => <div key={t} className="card p-4"><Icon name={i} className="text-primary" /><b className="block mt-2 text-[15px]">{t}</b><span className="text-sm text-muted">{d}</span></div>)}
              </div>
            )}
          </div>
          <div className="text-ink stick"><DonateForm s={st} causes={causes} initialCause={q.cause} initialAmount={q.amount ? Number(q.amount) : undefined} /></div>
        </div>
      );
    }
    case "instagram": {
      const st = await getSettings();
      const handle = (st.instagram?.handle || "").replace(/^@/, "");
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <InstagramFeed handle={handle} profileUrl={st.social.instagram || (handle ? `https://www.instagram.com/${handle}/` : "")} limit={Number(p.limit) || 8} pinned={(Array.isArray(p.postUrls) ? p.postUrls : []) as string[]} />
        </>
      );
    }
    case "donorWall": {
      const rows = await sql(`SELECT name, amount, anonymous, message, campaignTitle, paidAt FROM donations WHERE status = 'paid' AND wallApproved = 1 ORDER BY COALESCE(paidAt, createdAt) DESC LIMIT ${Math.min(Number(p.limit) || 12, 60)}`);
      const colors = ["var(--c-primary)", "var(--c-accent)", "var(--c-secondary)", "var(--c-highlight)"];
      const Card = ({ d, i }: { d: any; i: number }) => (
        <figure className="card p-5 relative text-ink w-[290px] shrink-0 md:w-auto">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-full text-white grid place-items-center font-bold font-head shrink-0" style={{ background: colors[i % 4] }}>{d.anonymous ? <Heart size={16} fill="currentColor" /> : String(d.name).trim().charAt(0).toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <b className="block truncate">{d.anonymous ? "Anonymous supporter" : d.name}</b>
              <span className="text-xs text-muted truncate block">{d.campaignTitle || "General Fund"} · {timeAgo(d.paidAt)}</span>
            </div>
            {p.showAmount !== false && <span className="text-sm font-bold text-primary shrink-0">₹{Number(d.amount).toLocaleString("en-IN")}</span>}
          </div>
          {d.message && <blockquote className="mt-3 text-[15px] text-muted leading-relaxed line-clamp-4">“{d.message}”</blockquote>}
        </figure>
      );
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          {rows.length === 0 ? (
            <div className="text-center card p-8 max-w-xl mx-auto text-ink"><Heart className="mx-auto text-accent" size={36} fill="currentColor" /><p className="mt-3 text-muted">Be the first name on our wall of kindness.</p><Link href="/donate" className="btn btn-primary mt-4">Donate & leave a message</Link></div>
          ) : p.layout === "marquee" && rows.length > 3 ? (
            <div className="overflow-hidden -mx-4 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
              <div className="flex gap-4 w-max marquee hover:[animation-play-state:paused] py-2" style={{ animationDuration: `${rows.length * 6}s` }}>
                {[...rows, ...rows].map((d, i) => <Card key={i} d={d} i={i} />)}
              </div>
            </div>
          ) : (
            <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-x-auto no-scrollbar snap-x pb-2">{rows.map((d, i) => <Card key={i} d={d} i={i} />)}</div>
          )}
          <div className="text-center mt-8"><Link href="/donate" className="btn btn-ghost"><Heart size={16} /> Add your name to the wall</Link></div>
        </>
      );
    }
    case "membersWall": {
      const kinds = (Array.isArray(p.kinds) && p.kinds.length ? p.kinds : ["volunteer", "internship"]).filter((k: string) => /^[a-z]+$/.test(k));
      const rows = await sql(`SELECT name, photo, city, role, kind, organization FROM applications WHERE published = 1 AND kind IN (${kinds.map(() => "?").join(",")}) ORDER BY id DESC LIMIT ${Math.min(Number(p.limit) || 12, 60)}`, kinds);
      const colors = ["var(--c-primary)", "var(--c-accent)", "var(--c-secondary)", "var(--c-highlight)"];
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          {rows.length === 0 ? (
            <div className="text-center card p-8 max-w-xl mx-auto text-ink"><Icon name="Users" className="mx-auto text-primary" size={36} /><p className="mt-3 text-muted">Our volunteer family is growing — be the first face here!</p><Link href="/join-now" className="btn btn-primary mt-4">Join as a volunteer</Link></div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 text-ink">
              {rows.map((m: any, i: number) => (
                <div key={i} className="glow p-4 text-center reveal">
                  <div className="rounded-2xl p-[3px]" style={{ background: `linear-gradient(135deg, ${colors[i % 4]}, var(--c-highlight))` }}>
                    {m.photo ? <Pic src={m.photo} alt={m.name} sizes="200px" className="rounded-[13px]" hover={false} />
                      : <span className="aspect-[4/3] rounded-[13px] bg-surface grid place-items-center text-3xl font-head font-bold" style={{ color: colors[i % 4] }}>{String(m.name).trim().charAt(0).toUpperCase()}</span>}
                  </div>
                  <b className="block mt-3 text-[15px] leading-tight">{m.name}</b>
                  <span className="block text-xs text-primary font-semibold mt-1 line-clamp-2">{m.role || m.kind}</span>
                  {m.city && <span className="block text-xs text-muted mt-0.5">{m.city}</span>}
                </div>
              ))}
            </div>
          )}
          <div className="text-center mt-8 flex flex-wrap justify-center gap-3"><Link href="/join-now" className="btn btn-ghost">Become a volunteer</Link><Link href="/internship" className="btn btn-ghost">Apply for internship</Link></div>
        </>
      );
    }
    case "logos": {
      const items = (Array.isArray(p.items) ? p.items : []).filter((x: any) => x?.image) as any[];
      if (!items.length) return null;
      const Logo = ({ it }: { it: any }) => {
        const inner = <Img src={it.image} alt={it.name || ""} title={it.name} sizes="160px" maxW={640} className="max-h-16 max-w-[160px] object-contain" />;
        return <span className="shrink-0 h-24 px-6 card grid place-items-center">{it.href ? <a href={it.href} target="_blank" rel="noreferrer">{inner}</a> : inner}</span>;
      };
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          {p.scroll !== false && items.length > 3 ? (
            <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
              <div className="flex gap-4 w-max marquee hover:[animation-play-state:paused] py-2">{[...items, ...items].map((it, i) => <Logo key={i} it={it} />)}</div>
            </div>
          ) : <div className="flex flex-wrap justify-center gap-4">{items.map((it, i) => <Logo key={i} it={it} />)}</div>}
        </>
      );
    }
    case "parallax":
      return (
        <section className="relative min-h-[420px] md:min-h-[520px] grid place-items-center text-center text-white overflow-hidden">
          <div className="absolute inset-0 bg-fixed bg-cover bg-center scale-105" style={{ backgroundImage: `url("${p.image || ""}")` }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(120deg, color-mix(in srgb, var(--c-highlight) 80%, transparent), color-mix(in srgb, var(--c-primary) 70%, transparent))" }} />
          <div className="relative container-x max-w-3xl py-20 reveal">
            {p.eyebrow && <span className="inline-block px-4 py-1.5 rounded-full bg-white/20 backdrop-blur text-xs font-bold uppercase tracking-[.2em]">{p.eyebrow}</span>}
            <h2 className="text-white mt-5 text-3xl md:text-5xl">{p.title}</h2>
            {p.text && <p className="mt-5 text-lg text-white/90">{p.text}</p>}
            {p.buttonLabel && <Link href={p.buttonHref || "/donate"} className="btn btn-white mt-8 !px-8 !py-3.5">{p.buttonLabel} <ArrowRight size={16} /></Link>}
          </div>
        </section>
      );
    case "richText":
      return (
        <div className={cx(p.narrow !== false && "max-w-3xl mx-auto")}>
          {p.title && <h2 className="mb-6 reveal">{p.title}</h2>}
          <div className="prose-c reveal" dangerouslySetInnerHTML={{ __html: safeHtml(p.html) }} />
        </div>
      );
    case "imageText":
      return (
        <div className={cx("grid lg:grid-cols-2 gap-10 lg:gap-16 items-start")}>
          <div className={cx("relative reveal stick", p.imageSide === "right" && "lg:order-2")}>
            <div className="absolute -inset-4 rounded-[40px] bg-gradient-brand opacity-20 blur-2xl" />
            <div className="relative rounded-[32px] overflow-hidden shadow-2xl ring-8 ring-white/70 bg-white"><Pic src={p.image} alt={p.title} sizes="(max-width: 1024px) 100vw, 50vw" ratio="auto" hover={false} /></div>
            <div className="absolute -bottom-6 -right-4 md:-right-6 w-24 h-24 rounded-3xl bg-gradient-brand opacity-90 -z-10 floaty" />
          </div>
          <div className="reveal stick lg:pt-6">
            {p.eyebrow && <span className="eyebrow-pill">{p.eyebrow}</span>}
            {p.title && <h2 className="mt-4 mb-2">{p.title}</h2>}
            {p.title && <span className="title-line mb-5" />}
            <div className="prose-c" dangerouslySetInnerHTML={{ __html: safeHtml(p.html) }} />
            {p.buttonLabel && <Link href={p.buttonHref || "#"} className="btn btn-primary mt-4">{p.buttonLabel} <ArrowRight size={16} /></Link>}
          </div>
        </div>
      );
    case "cards": {
      const items = (Array.isArray(p.items) ? p.items : []) as any[];
      const cols = { "2": "md:grid-cols-2", "3": "md:grid-cols-3", "4": "md:grid-cols-2 lg:grid-cols-4" }[String(p.columns || "3")];
      const colors = ["var(--c-primary)", "var(--c-accent)", "var(--c-secondary)", "var(--c-highlight)"];
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className={cx("grid gap-5 md:gap-6", cols)}>
            {items.map((it, i) => {
              const inner = (
                <>
                  {it.image ? <Pic src={it.image} alt={it.title} ratio="aspect-video" className="rounded-xl mb-5" hover={false} /> : (
                    <span className="w-14 h-14 rounded-2xl grid place-items-center text-white mb-5" style={{ background: colors[i % 4] }}><Icon name={it.icon} size={26} /></span>
                  )}
                  <h3>{it.title}</h3>
                  <p className="text-muted mt-2">{it.text}</p>
                </>
              );
              return it.href ? <Link key={i} href={it.href} className="glow p-6 reveal text-ink group">{inner}</Link> : <div key={i} className="glow p-6 reveal text-ink">{inner}</div>;
            })}
          </div>
        </>
      );
    }
    case "cta":
      return (
        <section className="container-x py-10 md:py-16">
          <div className={cx("relative rounded-[32px] overflow-hidden px-6 py-14 md:p-20 text-center text-white reveal", BG[p.bg && p.bg !== "default" ? p.bg : "gradient"])}>
            {p.image && <img src={p.image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-overlay" />}
            <div className="absolute -left-16 -top-16 w-64 h-64 rounded-full bg-white/15 blob" />
            <div className="absolute -right-10 -bottom-20 w-72 h-72 rounded-full bg-white/10 blob" />
            <div className="relative max-w-2xl mx-auto">
              <h2 className="text-white">{p.title}</h2>
              {p.text && <p className="mt-4 text-lg text-white/90">{p.text}</p>}
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {p.buttonLabel && <Link href={p.buttonHref || "/donate"} className="btn btn-white !px-7 !py-3.5"><Heart size={16} className="text-primary" fill="currentColor" />{p.buttonLabel}</Link>}
                {p.secondaryLabel && <Link href={p.secondaryHref || "#"} className="btn btn-outline !px-7 !py-3.5">{p.secondaryLabel}</Link>}
              </div>
            </div>
          </div>
        </section>
      );
    case "quote":
      return (
        <div className="grid md:grid-cols-[auto_minmax(0,1fr)] gap-8 items-center max-w-5xl mx-auto reveal">
          {p.image && <div className="w-60 md:w-72 mx-auto rounded-3xl overflow-hidden shadow-xl ring-8 ring-primary/15"><Pic src={p.image} alt="" sizes="288px" hover={false} /></div>}
          <div>
            <QuoteIcon size={44} className="text-primary" />
            <blockquote className="text-xl md:text-3xl font-head font-semibold leading-snug mt-3">{p.quote}</blockquote>
            <div className="mt-5"><b>{p.author}</b>{p.role && <span className="text-muted"> · {p.role}</span>}</div>
          </div>
        </div>
      );
    case "video": {
      const embed = youtubeEmbed(p.url);
      if (!embed) {
        // a channel link (or empty) — show the latest channel videos instead of an empty placeholder
        const { videos, channelUrl } = await fetchYouTube(8);
        if (!videos.length) return null;
        return (
          <div className="reveal">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <h2>{p.title || "Watch our work"}</h2>
              <a href={channelUrl} target="_blank" rel="noreferrer" className="btn btn-ghost !py-2.5 text-sm shrink-0">View channel</a>
            </div>
            <ReelSlider brand="youtube" reels={videos.map((v) => ({ key: v.id, yt: v.id, short: !!v.short, caption: v.title, link: v.short ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}` }))} />
          </div>
        );
      }
      return (
        <div className="max-w-4xl mx-auto reveal">
          {p.title && <h2 className="text-center mb-8">{p.title}</h2>}
          {embed ? (
            <div className="aspect-video rounded-theme overflow-hidden shadow-2xl"><iframe src={embed} className="w-full h-full" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" title={p.title || "video"} /></div>
          ) : (
            <a href={p.url} target="_blank" rel="noreferrer" className="relative block aspect-video rounded-theme overflow-hidden bg-gradient-brand grid place-items-center text-white">
              <span className="w-20 h-20 rounded-full bg-white/25 grid place-items-center pulse-ring"><Play size={34} fill="currentColor" /></span>
              <span className="absolute bottom-5 font-semibold">Watch on YouTube</span>
            </a>
          )}
        </div>
      );
    }
    case "youtube": {
      const { videos, channelUrl } = await fetchYouTube(Number(p.limit) || 15);
      const subscribe = channelUrl.replace(/\/$/, "") + "?sub_confirmation=1";
      return (
        <div className="reveal">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              {p.eyebrow && <span className="eyebrow-pill">{p.eyebrow}</span>}
              <h2 className="mt-3">{p.title || "Watch our stories"}</h2>
              {p.subtitle && <p className="text-muted mt-2 max-w-2xl">{p.subtitle}</p>}
            </div>
            <div className="flex gap-2 shrink-0">
              <a href={channelUrl} target="_blank" rel="noreferrer" className="btn btn-ghost !py-2.5 text-sm">View channel</a>
              <a href={subscribe} target="_blank" rel="noreferrer" className="btn !py-2.5 text-sm text-white" style={{ background: "#ff0000" }}><SocialIcon name="youtube" size={18} /> Subscribe</a>
            </div>
          </div>
          {videos.length ? (
            <ReelSlider brand="youtube" reels={videos.map((v) => ({ key: v.id, yt: v.id, short: !!v.short, caption: v.title, link: v.short ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}` }))} />
          ) : (
            <a href={channelUrl} target="_blank" rel="noreferrer" className="relative block aspect-video rounded-[24px] overflow-hidden grid place-items-center text-white" style={{ background: "linear-gradient(135deg,#ff0000,#b20710)" }}>
              <span className="text-center"><SocialIcon name="youtube" size={56} /><b className="block mt-3 font-head text-xl">Watch CCRAF on YouTube</b></span>
            </a>
          )}
        </div>
      );
    }
    case "newsletter":
      return (
        <div className="card p-8 md:p-12 text-center max-w-3xl mx-auto relative overflow-hidden reveal text-ink">
          <div className="absolute -right-14 -top-14 w-44 h-44 rounded-full bg-primary/15 blob" />
          <h2>{p.title || "Subscribe"}</h2>
          {p.text && <p className="text-muted mt-3">{p.text}</p>}
          <div className="mt-6 flex justify-center"><NewsletterForm /></div>
        </div>
      );
    case "form":
      return (
        <div className="max-w-3xl mx-auto card p-6 md:p-10 reveal text-ink">
          {p.title && <h2 className="mb-2">{p.title}</h2>}
          {p.text && <p className="text-muted mb-6">{p.text}</p>}
          <SmartForm kind={p.kind || "contact"} />
        </div>
      );
    case "map": {
      const st = await getSettings();
      return (
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-6 text-ink">
          <div className="card p-7 space-y-5 reveal">
            <h2>{p.title || "Visit us"}</h2>
            <p className="flex gap-3"><MapPin className="text-primary shrink-0" />{st.contact.address}</p>
            <p className="flex gap-3"><Phone className="text-primary shrink-0" /><a href={`tel:${String(st.contact.phone || "").replace(/[^\d+]/g, "")}`}>{st.contact.phone}</a></p>
            <p className="flex gap-3"><Mail className="text-primary shrink-0" /><a href={`mailto:${st.contact.email}`}>{st.contact.email}</a></p>
          </div>
          {st.contact.mapEmbed && <iframe src={st.contact.mapEmbed} className="w-full min-h-[340px] rounded-theme border-0 reveal" loading="lazy" title="map" />}
        </div>
      );
    }
    case "html":
      return <div dangerouslySetInnerHTML={{ __html: p.html || "" }} />;
    case "spacer":
      return <div style={{ height: Number(p.height) || 40 }} />;
    default:
      return null;
  }
}

export function TeamGrid({ rows }: { rows: any[] }) {
  const grads = ["linear-gradient(135deg,#f97316,#db2777)", "linear-gradient(135deg,#0d9488,#2563eb)", "linear-gradient(135deg,#7c3aed,#db2777)", "linear-gradient(135deg,#16a34a,#0d9488)", "linear-gradient(135deg,#eab308,#f97316)"];
  const initials = (n: string) => n.replace(/^(Dr\.|Prof\.|Sh\.|Smt\.|Shri|Ms\.|Mrs\.|Mr\.)\s*/i, "").split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 text-ink">
      {rows.map((m, i) => (
        <div key={m.id} className="flip h-[290px] sm:h-[390px] reveal" style={{ transitionDelay: `${(i % 8) * 50}ms` }}>
          <div className="flip-inner">
            <div className="flip-face glow p-3 sm:p-6 flex flex-col items-center justify-center text-center overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-16 sm:h-24 opacity-90" style={{ background: grads[i % 5] }} />
              <div className="relative w-full max-w-[220px] rounded-2xl p-1 shadow-xl" style={{ background: grads[i % 5] }}>
                {m.photo ? <Pic src={m.photo} alt={m.name} sizes="240px" className="rounded-xl" hover={false} />
                  : <span className="aspect-[4/3] rounded-xl bg-white grid place-items-center text-3xl font-head font-extrabold"><span className="text-gradient">{initials(m.name)}</span></span>}
              </div>
              <h3 className="mt-3 sm:mt-4 text-[15px] sm:text-lg leading-tight">{m.name}</h3>
              <p className="text-xs sm:text-sm text-primary font-semibold mt-1 line-clamp-2">{m.role}</p>
              <span className="mt-2 sm:mt-3 text-[10px] sm:text-[11px] uppercase tracking-wider font-bold px-2.5 sm:px-3 py-1 rounded-full bg-primary/10 text-primary">{m.groupName}</span>
            </div>
            <div className="flip-face flip-back rounded-[28px] p-4 sm:p-6 text-white flex flex-col justify-center text-center overflow-y-auto" style={{ background: grads[i % 5] }}>
              <h3 className="text-white text-[15px] sm:text-lg">{m.name}</h3>
              <p className="text-white/90 text-xs sm:text-sm mt-2 sm:mt-3 leading-relaxed line-clamp-[7] sm:line-clamp-[8]">{m.bio || m.role}</p>
              {m.linkedin && <a href={m.linkedin} target="_blank" rel="noreferrer" className="btn btn-white !py-2 mt-4 mx-auto text-sm">LinkedIn</a>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function PublicationGrid({ rows, showFilters = true }: { rows: any[]; showFilters?: boolean }) {
  return <Publications rows={rows.map((r) => ({ id: r.id, title: r.title, kind: r.kind, summary: r.summary, cover: r.cover, fileUrl: r.fileUrl, date: r.date }))} showFilters={showFilters} />;
}

function Filters({ param, current, options }: { base: string; param: string; current?: string; options: string[][] }) {
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar mb-8 pb-1">
      <Link href="?" scroll={false} className={cx("btn !py-2 text-sm", !current ? "btn-primary" : "btn-ghost")}>All</Link>
      {options.map(([v, l]) => <Link key={v} href={`?${param}=${encodeURIComponent(v)}`} scroll={false} className={cx("btn !py-2 text-sm", current === v ? "btn-primary" : "btn-ghost")}>{l}</Link>)}
    </div>
  );
}

async function HeroStats() {
  const stats = (await all("stats")).slice(0, 4);
  if (!stats.length) return null;
  const colors = ["var(--c-primary)", "var(--c-accent)", "var(--c-secondary)", "var(--c-highlight)"];
  return (
    <div className="container-x relative z-10 pb-4">
      <div className="glow grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-black/5 overflow-hidden">
        {stats.map((st, i) => (
          <div key={st.id} className="p-4 md:p-6 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 min-w-0">
            <span className="w-10 h-10 md:w-12 md:h-12 rounded-2xl grid place-items-center text-white shrink-0" style={{ background: colors[i % 4] }}><Icon name={st.icon} size={20} /></span>
            <div className="min-w-0"><div className="text-[1.6rem] leading-tight md:text-3xl font-head font-extrabold" style={{ color: colors[i % 4] }}><Counter value={Number(st.value)} suffix={st.suffix} /></div><div className="text-xs md:text-sm text-muted leading-snug">{st.label}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
