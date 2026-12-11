import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Heart, ChevronRight } from "lucide-react";
import Icon from "../Icon";
import { inr, fmtDate, cx } from "@/lib/utils";

const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='#fdba74'/><stop offset='1' stop-color='#f0abfc'/></linearGradient></defs><rect width='400' height='300' fill='url(#g)'/></svg>`);
export const img = (u?: string) => u || FALLBACK;

/** Shows the WHOLE image (never cropped). Empty space is filled with a soft blurred copy of the same picture. */
export function Pic({ src, alt = "", className = "", ratio = "aspect-[4/3]", hover = true, priority = false }: { src?: string; alt?: string; className?: string; ratio?: string; hover?: boolean; priority?: boolean }) {
  const u = img(src);
  return (
    <div className={cx("relative overflow-hidden bg-soft", ratio, className)}>
      <img src={u} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-60" loading="lazy" />
      <img src={u} alt={alt} loading={priority ? "eager" : "lazy"} className={cx("relative w-full h-full object-contain", hover && "group-hover:scale-[1.03] transition duration-700")} />
    </div>
  );
}

export function SectionHead({ eyebrow, title, subtitle, center = true, action }: { eyebrow?: string; title?: string; subtitle?: string; center?: boolean; action?: { label: string; href: string } }) {
  if (!title && !eyebrow) return null;
  return (
    <div className={cx("sec-head mb-10 md:mb-12 reveal flex flex-col gap-3", center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between")}>
      <div className={center ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        {title && <h2 className="mt-3">{title}</h2>}
        {subtitle && <p className="text-muted mt-3 text-[1.05rem]">{subtitle}</p>}
      </div>
      {action && <Link href={action.href} className="btn btn-ghost shrink-0">{action.label} <ArrowRight size={16} /></Link>}
    </div>
  );
}

export function PageBanner({ title, subtitle, image, crumbs }: { title: string; subtitle?: string; image?: string; crumbs?: { label: string; href?: string }[] }) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-brand" />
      {image && <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-15 blur-sm" />}
      <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-white/15 blob" />
      <div className="absolute left-1/3 -bottom-24 w-64 h-64 rounded-full bg-white/10 blob" />
      <div className="container-x relative py-14 md:py-24 text-white">
        {crumbs && (
          <div className="flex items-center gap-1 text-sm text-white/80 mb-4 flex-wrap">
            <Link href="/">Home</Link>
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-1"><ChevronRight size={14} />{c.href ? <Link href={c.href}>{c.label}</Link> : <span className="text-white">{c.label}</span>}</span>
            ))}
          </div>
        )}
        <div className={image ? "grid lg:grid-cols-[1fr_380px] gap-8 items-center" : ""}>
          <div>
            <h1 className="max-w-4xl">{title}</h1>
            {subtitle && <p className="mt-4 max-w-2xl text-lg text-white/90">{subtitle}</p>}
          </div>
          {image && <div className="hidden lg:block rounded-3xl overflow-hidden shadow-2xl ring-4 ring-white/30"><Pic src={image} alt={title} ratio="aspect-[4/3]" hover={false} /></div>}
        </div>
      </div>
      <svg className="absolute bottom-0 inset-x-0 w-full h-8 md:h-12 text-bg" viewBox="0 0 1440 60" preserveAspectRatio="none" fill="currentColor"><path d="M0 60V30C240 0 480 0 720 22s480 38 720 8v30z" /></svg>
    </section>
  );
}

export function Progress({ raised, goal, color }: { raised: number; goal: number; color?: string }) {
  const pct = Math.min(100, Math.round((raised / Math.max(goal, 1)) * 100));
  return (
    <div>
      <div className="h-2.5 rounded-full bg-black/5 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${Math.max(pct, 3)}%`, background: color || "linear-gradient(90deg, var(--c-primary), var(--c-accent))" }} />
      </div>
      <div className="flex justify-between text-sm mt-2">
        <span><b className="text-ink">{inr(raised)}</b> <span className="text-muted">raised</span></span>
        <span className="text-muted">{pct}% of {inr(goal)}</span>
      </div>
    </div>
  );
}

export function CampaignCard({ c }: { c: any }) {
  const raised = Number(c.raised || 0) + Number(c.offlineRaised || 0);
  return (
    <div className="card overflow-hidden flex flex-col tilt reveal group">
      <Link href={`/causes/${c.slug}`} className="relative block">
        <Pic src={c.image} alt={c.title} ratio="aspect-[16/10]" />
        {c.category && <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-white/90 text-primary">{c.category}</span>}
      </Link>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="line-clamp-2"><Link href={`/causes/${c.slug}`} className="hover:text-primary">{c.title}</Link></h3>
        <p className="text-muted text-[15px] mt-2 line-clamp-2 flex-1">{c.summary}</p>
        <div className="mt-4"><Progress raised={raised} goal={Number(c.goal || 0)} /></div>
        <Link href={`/donate?cause=${c.slug}`} className="btn btn-primary mt-5 w-full"><Heart size={16} fill="currentColor" /> Donate</Link>
      </div>
    </div>
  );
}

export function PostCard({ p }: { p: any }) {
  return (
    <Link href={`/blog/${p.slug}`} className="card overflow-hidden flex flex-col tilt reveal group">
      <Pic src={p.cover} alt={p.title} ratio="aspect-[16/10]" />
      <div className="p-5 flex-1 flex flex-col">
        <div className="text-xs font-bold uppercase tracking-wider text-primary">{p.category}</div>
        <h3 className="mt-2 line-clamp-2 group-hover:text-primary transition">{p.title}</h3>
        <p className="text-muted text-[15px] mt-2 line-clamp-3 flex-1">{p.excerpt}</p>
        <div className="mt-4 flex items-center justify-between text-sm text-muted">
          <span>{fmtDate(p.publishedAt)}</span>
          <span className="font-semibold text-primary flex items-center gap-1">Read more <ArrowRight size={14} /></span>
        </div>
      </div>
    </Link>
  );
}

export function EventCard({ e }: { e: any }) {
  return (
    <Link href={`/events/${e.slug}`} className="card overflow-hidden tilt reveal group flex flex-col">
      <div className="relative">
        <Pic src={e.image} alt={e.title} ratio="aspect-[4/3]" />
        {e.date && (
          <div className="absolute top-3 left-3 bg-white rounded-xl px-3 py-1.5 text-center shadow">
            <div className="text-xl font-extrabold font-head text-primary leading-none">{new Date(e.date).getDate()}</div>
            <div className="text-[11px] uppercase font-bold">{new Date(e.date).toLocaleString("en", { month: "short" })}</div>
          </div>
        )}
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-secondary text-white">{e.kind}</span>
      </div>
      <div className="p-5">
        <h3 className="line-clamp-2 group-hover:text-primary transition">{e.title}</h3>
        <div className="flex flex-wrap gap-3 text-sm text-muted mt-2">
          {e.date && <span className="flex items-center gap-1"><CalendarDays size={14} />{fmtDate(e.date)}</span>}
          {e.location && <span className="flex items-center gap-1"><MapPin size={14} />{e.location}</span>}
        </div>
      </div>
    </Link>
  );
}

export function ProgramCard({ p, i = 0 }: { p: any; i?: number }) {
  return (
    <Link href={`/focus-areas/${p.slug}`} className="group relative card p-6 md:p-7 overflow-hidden tilt reveal flex flex-col" style={{ transitionDelay: `${i * 60}ms` }}>
      <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full opacity-15 group-hover:scale-150 transition duration-700" style={{ background: p.color }} />
      <span className="w-14 h-14 rounded-2xl grid place-items-center text-white shadow-lg" style={{ background: `linear-gradient(135deg, ${p.color}, color-mix(in srgb, ${p.color} 60%, #000))` }}>
        <Icon name={p.icon} size={26} />
      </span>
      <h3 className="mt-5">{p.title}</h3>
      <p className="text-muted mt-2 text-[15px] flex-1">{p.summary}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-sm uppercase tracking-wider" style={{ color: p.color }}>Know more <ArrowRight size={15} className="group-hover:translate-x-1 transition" /></span>
    </Link>
  );
}
