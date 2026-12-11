import Link from "next/link";
import { ArrowRight, Heart, Play, Quote as QuoteIcon, Download, ChevronDown, Phone, Mail, MapPin, Megaphone, CalendarDays, Newspaper } from "lucide-react";
import { all } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { activeAnnouncements } from "@/lib/queries";
import { safeHtml, youtubeEmbed, fmtDate, cx } from "@/lib/utils";
import { SectionHead, CampaignCard, PostCard, EventCard, ProgramCard, img } from "../site/Cards";
import Icon from "../Icon";
import Counter from "./Counter";
import Hero3DLoader from "./Hero3DLoader";
import NewsletterForm from "../site/NewsletterForm";
import SmartForm from "../site/Forms";

type Sec = { type: string; props: Record<string, any> };

const BG: Record<string, string> = {
  default: "", soft: "bg-soft", surface: "bg-surface", primary: "bg-primary text-white", secondary: "bg-secondary text-white",
  accent: "bg-accent text-white", gradient: "bg-gradient-brand text-white", dark: "bg-[#141024] text-white",
};
const PAD: Record<string, string> = { normal: "py-16 md:py-24", compact: "py-10 md:py-14", large: "py-24 md:py-32", none: "" };

export default async function RenderSections({ sections }: { sections: Sec[] }) {
  const list = (sections || []).filter((s) => s && !s.props?.hidden);
  return (
    <>
      {list.map((s, i) => (
        <SectionShell key={i} s={s}>
          <Section s={s} />
        </SectionShell>
      ))}
    </>
  );
}

function SectionShell({ s, children }: { s: Sec; children: React.ReactNode }) {
  const p = s.props || {};
  if (["hero", "slider", "whatsNew", "spacer", "cta"].includes(s.type)) return <div id={p.anchor || undefined}>{children}</div>;
  return (
    <section id={p.anchor || undefined} className={cx("relative overflow-hidden", BG[p.bg || "default"], PAD[p.padding || "normal"])}>
      <div className="container-x relative">{children}</div>
    </section>
  );
}

async function Section({ s }: { s: Sec }) {
  const p = s.props || {};
  const light = ["primary", "secondary", "accent", "gradient", "dark"].includes(p.bg);
  switch (s.type) {
    case "hero": {
      const settings = await getSettings();
      const show3D = p.show3D !== false && settings.theme.enable3D;
      return (
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 -z-0">
            <div className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full opacity-30 blur-3xl blob" style={{ background: "var(--c-primary)" }} />
            <div className="absolute top-20 right-[-120px] w-[460px] h-[460px] rounded-full opacity-25 blur-3xl blob" style={{ background: "var(--c-highlight)" }} />
            <div className="absolute bottom-[-160px] left-1/3 w-[420px] h-[420px] rounded-full opacity-20 blur-3xl blob" style={{ background: "var(--c-secondary)" }} />
          </div>
          <div className="container-x relative grid lg:grid-cols-[1.05fr_.95fr] gap-10 items-center pt-10 pb-16 md:pt-16 md:pb-24">
            <div className="relative z-10">
              {p.eyebrow && <span className="eyebrow">{p.eyebrow}</span>}
              <h1 className="mt-4">{p.title} {p.highlight && <span className="text-gradient">{p.highlight}</span>}</h1>
              {p.subtitle && <p className="mt-5 text-lg md:text-xl text-muted max-w-xl leading-relaxed">{p.subtitle}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                {p.primaryLabel && <Link href={p.primaryHref || "/donate"} className="btn btn-primary !px-7 !py-3.5 text-base"><Heart size={18} fill="currentColor" />{p.primaryLabel}</Link>}
                {p.secondaryLabel && <Link href={p.secondaryHref || "/about-us"} className="btn btn-ghost !px-7 !py-3.5 text-base">{p.secondaryLabel} <ArrowRight size={18} /></Link>}
              </div>
              <div className="mt-9 flex items-center gap-4">
                <div className="flex -space-x-3">
                  {["var(--c-primary)", "var(--c-accent)", "var(--c-secondary)", "var(--c-highlight)"].map((c, i) => (
                    <span key={i} className="w-10 h-10 rounded-full border-[3px] border-[var(--c-bg)] grid place-items-center text-white" style={{ background: c }}><Heart size={14} fill="currentColor" /></span>
                  ))}
                </div>
                <p className="text-sm text-muted leading-snug"><b className="text-ink">80G tax benefit</b> on every donation<br />Instant e-receipt · UPI, cards & netbanking</p>
              </div>
            </div>
            <div className="relative h-[380px] sm:h-[460px] lg:h-[540px]">
              <div className="absolute inset-[8%] rounded-[44%_56%_52%_48%/48%_42%_58%_52%] overflow-hidden shadow-2xl blob">
                <img src={img(p.image)} alt="" className="w-full h-full object-cover" fetchPriority="high" />
                <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent" />
              </div>
              {show3D && <Hero3DLoader />}
              <div className="absolute left-0 bottom-10 card px-4 py-3 flex items-center gap-3 floaty z-10">
                <span className="w-10 h-10 rounded-full bg-secondary/15 text-secondary grid place-items-center"><Icon name="Brain" /></span>
                <div className="text-sm"><b className="block">Mental health</b><span className="text-muted">in schools & communities</span></div>
              </div>
              <div className="absolute right-0 top-12 card px-4 py-3 flex items-center gap-3 floaty z-10" style={{ animationDelay: "1.5s" }}>
                <span className="w-10 h-10 rounded-full bg-accent/15 text-accent grid place-items-center"><Icon name="HeartHandshake" /></span>
                <div className="text-sm"><b className="block">Women first</b><span className="text-muted">skills & justice</span></div>
              </div>
            </div>
          </div>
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
                <img src={img(sl.image)} alt="" className="absolute inset-0 w-full h-full object-cover" />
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
      const [anns, posts, events] = await Promise.all([activeAnnouncements(), all("posts", { published: true }, "publishedAt DESC", 3), all("events", { published: true }, "date DESC", 2)]);
      const items = [
        ...anns.filter((a) => a.display !== "ticker").slice(0, 2).map((a) => ({ icon: <Megaphone size={16} />, label: "Announcement", title: a.title, href: a.ctaUrl || "/updates" })),
        ...events.map((e) => ({ icon: <CalendarDays size={16} />, label: fmtDate(e.date), title: e.title, href: `/events/${e.slug}` })),
        ...posts.map((x) => ({ icon: <Newspaper size={16} />, label: fmtDate(x.publishedAt), title: x.title, href: `/blog/${x.slug}` })),
      ].slice(0, 6);
      if (!items.length) return null;
      return (
        <div className="container-x relative -mt-6 md:-mt-10 z-10">
          <div className="card p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4 reveal">
            <div className="flex items-center gap-2 shrink-0 pr-4 md:border-r border-black/10">
              <span className="w-9 h-9 rounded-full bg-gradient-brand text-white grid place-items-center pulse-ring"><Megaphone size={16} /></span>
              <b className="font-head">{p.title || "What's New"}</b>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x">
              {items.map((it, i) => (
                <Link key={i} href={it.href} className="snap-start shrink-0 w-[260px] md:w-[280px] p-3 rounded-xl hover:bg-primary/6 transition flex gap-3">
                  <span className="text-primary mt-0.5">{it.icon}</span>
                  <span className="min-w-0"><span className="block text-xs text-muted">{it.label}</span><span className="block font-semibold text-[15px] line-clamp-2">{it.title}</span></span>
                </Link>
              ))}
            </div>
          </div>
        </div>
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
              <details key={st.id} className="card p-5 md:p-7 reveal tilt group cursor-pointer" style={{ transitionDelay: `${i * 80}ms` }}>
                <summary className="list-none">
                  <span className="w-12 h-12 rounded-2xl grid place-items-center text-white mb-4" style={{ background: colors[i % 4] }}><Icon name={st.icon} size={22} /></span>
                  <div className="text-3xl md:text-5xl font-extrabold font-head" style={{ color: colors[i % 4] }}><Counter value={Number(st.value)} suffix={st.suffix} /></div>
                  <div className={cx("mt-2 text-[14px] md:text-[15px] font-medium", light ? "text-ink/80" : "text-muted")}>{st.label}</div>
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
            <Link href="/donate" className="relative rounded-theme p-7 overflow-hidden bg-gradient-brand text-white flex flex-col justify-between reveal tilt min-h-[240px]">
              <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-white/15 blob" />
              <Heart size={34} fill="currentColor" />
              <div><h3 className="text-2xl">Fuel all five programmes</h3><p className="text-white/85 mt-2">A general gift goes where it is needed most.</p><span className="btn btn-white mt-5">Donate now</span></div>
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
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-ink">{rows.map((c) => <CampaignCard key={c.id} c={c} />)}</div>
          <div className="text-center mt-10"><Link href="/causes" className="btn btn-ghost">View all causes <ArrowRight size={16} /></Link></div>
        </>
      );
    }
    case "donateStrip": {
      const st = await getSettings();
      return (
        <div className="rounded-theme p-6 md:p-10 bg-gradient-brand text-white grid md:grid-cols-[1fr_auto] gap-6 items-center reveal">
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
    case "testimonials": {
      const rows = await all("testimonials");
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 -mx-4 px-4">
            {rows.map((t, i) => (
              <figure key={t.id} className="snap-center shrink-0 w-[85%] sm:w-[48%] lg:w-[32%] card p-7 relative text-ink reveal" style={{ transitionDelay: `${i * 60}ms` }}>
                <QuoteIcon className="absolute top-5 right-5 text-primary/15" size={56} />
                <blockquote className="text-[1.05rem] leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  {t.photo ? <img src={t.photo} alt="" className="w-12 h-12 rounded-full object-cover" /> : <span className="w-12 h-12 rounded-full bg-gradient-brand text-white grid place-items-center font-bold">{String(t.name).charAt(0)}</span>}
                  <span><b className="block">{t.name}</b><span className="text-sm text-muted">{t.role}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      );
    }
    case "partners": {
      const rows = await all("partners");
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {rows.map((r) => (
              <a key={r.id} href={r.url || undefined} target="_blank" rel="noreferrer" className="card h-28 grid place-items-center p-5 text-center reveal tilt text-ink">
                {r.logo ? <img src={r.logo} alt={r.name} className="max-h-16 max-w-full object-contain grayscale hover:grayscale-0 transition" /> : <span className="font-head font-bold text-lg">{r.name}</span>}
              </a>
            ))}
          </div>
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
          <div className="columns-2 md:columns-4 gap-4 [&>*]:mb-4">
            {rows.filter((r) => r.kind === "image").map((r) => (
              <a key={r.id} href={r.url} target="_blank" rel="noreferrer" className="block rounded-theme overflow-hidden reveal group"><img src={r.url} alt={r.title} loading="lazy" className="w-full group-hover:scale-105 transition duration-700" /></a>
            ))}
          </div>
        </>
      );
    }
    case "publications": {
      const rows = await all("publications", undefined, undefined, Number(p.limit) || 6);
      return (
        <>
          <SectionHead eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />
          <PublicationGrid rows={rows} />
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
    case "richText":
      return (
        <div className={cx(p.narrow !== false && "max-w-3xl mx-auto")}>
          {p.title && <h2 className="mb-6 reveal">{p.title}</h2>}
          <div className="prose-c reveal" dangerouslySetInnerHTML={{ __html: safeHtml(p.html) }} />
        </div>
      );
    case "imageText":
      return (
        <div className={cx("grid lg:grid-cols-2 gap-10 lg:gap-16 items-center")}>
          <div className={cx("relative reveal", p.imageSide === "right" && "lg:order-2")}>
            <div className="absolute -inset-4 rounded-[40px] bg-gradient-brand opacity-20 blur-2xl" />
            <img src={img(p.image)} alt="" loading="lazy" className="relative w-full aspect-[4/3.3] object-cover rounded-[32px] shadow-2xl" />
            <div className="absolute -bottom-5 -right-3 md:-right-6 w-24 h-24 rounded-3xl bg-gradient-brand opacity-90 -z-0 floaty" />
          </div>
          <div className="reveal">
            {p.eyebrow && <span className="eyebrow">{p.eyebrow}</span>}
            {p.title && <h2 className="mt-3 mb-5">{p.title}</h2>}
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
                  {it.image ? <img src={it.image} alt="" className="w-full aspect-video object-cover rounded-xl mb-5" /> : (
                    <span className="w-14 h-14 rounded-2xl grid place-items-center text-white mb-5" style={{ background: colors[i % 4] }}><Icon name={it.icon} size={26} /></span>
                  )}
                  <h3>{it.title}</h3>
                  <p className="text-muted mt-2">{it.text}</p>
                </>
              );
              return it.href ? <Link key={i} href={it.href} className="card p-7 tilt reveal text-ink">{inner}</Link> : <div key={i} className="card p-7 tilt reveal text-ink">{inner}</div>;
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
        <div className="grid md:grid-cols-[auto_1fr] gap-8 items-center max-w-5xl mx-auto reveal">
          {p.image && <img src={p.image} alt="" className="w-40 h-40 md:w-56 md:h-56 rounded-full object-cover mx-auto shadow-xl ring-8 ring-primary/15" />}
          <div>
            <QuoteIcon size={44} className="text-primary" />
            <blockquote className="text-xl md:text-3xl font-head font-semibold leading-snug mt-3">{p.quote}</blockquote>
            <div className="mt-5"><b>{p.author}</b>{p.role && <span className="text-muted"> · {p.role}</span>}</div>
          </div>
        </div>
      );
    case "video": {
      const embed = youtubeEmbed(p.url);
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
        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-6 text-ink">
          <div className="card p-7 space-y-5 reveal">
            <h2>{p.title || "Visit us"}</h2>
            <p className="flex gap-3"><MapPin className="text-primary shrink-0" />{st.contact.address}</p>
            <p className="flex gap-3"><Phone className="text-primary shrink-0" /><a href={`tel:${st.contact.phone}`}>{st.contact.phone}</a></p>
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
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 text-ink">
      {rows.map((m, i) => (
        <div key={m.id} className="card p-5 text-center tilt reveal group" style={{ transitionDelay: `${i * 50}ms` }}>
          <div className="relative w-28 h-28 md:w-32 md:h-32 mx-auto">
            <div className="absolute inset-0 rounded-full bg-gradient-brand group-hover:rotate-180 transition duration-1000" />
            {m.photo ? <img src={m.photo} alt={m.name} className="absolute inset-1 w-[calc(100%-8px)] h-[calc(100%-8px)] rounded-full object-cover border-4 border-white" />
              : <span className="absolute inset-1 rounded-full bg-surface border-4 border-white grid place-items-center text-3xl font-head font-bold text-primary">{String(m.name).charAt(0)}</span>}
          </div>
          <h3 className="mt-4 text-lg">{m.name}</h3>
          <p className="text-sm text-primary font-semibold">{m.role}</p>
          <p className="text-xs text-muted mt-1">{m.groupName}</p>
          {m.bio && <p className="text-sm text-muted mt-2 line-clamp-3">{m.bio}</p>}
          {m.linkedin && <a href={m.linkedin} target="_blank" rel="noreferrer" className="text-sm font-semibold text-secondary mt-2 inline-block">LinkedIn →</a>}
        </div>
      ))}
    </div>
  );
}

export function PublicationGrid({ rows }: { rows: any[] }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 text-ink">
      {rows.map((r) => (
        <div key={r.id} className="card overflow-hidden tilt reveal flex flex-col">
          <div className="aspect-[4/3] overflow-hidden bg-soft"><img src={img(r.cover)} alt="" loading="lazy" className="w-full h-full object-cover" /></div>
          <div className="p-5 flex flex-col flex-1">
            <span className="text-xs font-bold uppercase tracking-wider text-secondary">{r.kind} · {fmtDate(r.date)}</span>
            <h3 className="mt-2">{r.title}</h3>
            <p className="text-muted text-[15px] mt-2 flex-1">{r.summary}</p>
            {r.fileUrl ? (
              <div className="flex gap-2 mt-4">
                <a href={r.fileUrl} target="_blank" rel="noreferrer" className="btn btn-ghost flex-1">View</a>
                <a href={r.fileUrl} download className="btn btn-primary flex-1"><Download size={16} />Download</a>
              </div>
            ) : <span className="text-sm text-muted mt-4">Coming soon</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
