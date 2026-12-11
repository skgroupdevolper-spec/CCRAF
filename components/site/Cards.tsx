import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Heart, ChevronRight } from "lucide-react";
import Icon from "../Icon";
import { inr, fmtDate, cx } from "@/lib/utils";

const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='#fdba74'/><stop offset='1' stop-color='#f0abfc'/></linearGradient></defs><rect width='400' height='300' fill='url(#g)'/></svg>`);
export const img = (u?: string) => u || FALLBACK;

/** Shows the WHOLE image (never cropped). Empty space is filled with a soft blurred copy of the same picture. */
export function Pic({ src, alt = "", className = "", ratio = "aspect-[4/3]", hover = true, priority = false }: { src?: string; alt?: string; className?: string; ratio?: string; hover?: boolean; priority?: boolean }) {
  const u = img(src);
  if (ratio === "auto") return <img src={u} alt={alt} loading={priority ? "eager" : "lazy"} className={cx("block w-full h-auto", hover && "group-hover:scale-[1.03] transition duration-700", className)} />;
  return (
    <div className={cx("relative overflow-hidden", ratio, className)} style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--c-primary) 8%, #fff), color-mix(in srgb, var(--c-highlight) 8%, #fff))" }}>
      <img src={u} alt={alt} loading={priority ? "eager" : "lazy"} className={cx("relative w-full h-full object-contain text-transparent", hover && "group-hover:scale-[1.03] transition duration-700")} />
    </div>
  );
}

export function SectionHead({ eyebrow, title, subtitle, center = true, action }: { eyebrow?: string; title?: string; subtitle?: string; center?: boolean; action?: { label: string; href: string } }) {
  if (!title && !eyebrow) return null;
  return (
    <div className={cx("sec-head mb-10 md:mb-12 reveal flex flex-col gap-3", center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between")}>
      <div className={center ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <span className="eyebrow-pill">{eyebrow}</span>}
        {title && <h2 className="mt-4">{title}</h2>}
        {title && <span className={cx("title-line", center && "mx-auto")} />}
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
        <div className={image ? "grid lg:grid-cols-[minmax(0,1fr)_380px] gap-8 items-center" : ""}>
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

export function Progress({ raised, goal }: { raised: number; goal: number; color?: string }) {
  const pct = Math.min(100, Math.round((raised / Math.max(goal, 1)) * 100));
  return (
    <div>
      <div className="bar"><i style={{ width: `${Math.max(pct, 4)}%` }} /></div>
      <div className="grid grid-cols-2 gap-2 mt-3">
        <div className="rounded-xl px-3 py-2 bg-primary/6"><div className="text-[11px] uppercase tracking-wider text-muted">Raised</div><b className="text-ink">{inr(raised)}</b></div>
        <div className="rounded-xl px-3 py-2 bg-highlight/6 text-right"><div className="text-[11px] uppercase tracking-wider text-muted">Goal</div><b className="text-ink">{inr(goal)}</b></div>
      </div>
    </div>
  );
}

export function CampaignCard({ c }: { c: any }) {
  const raised = Number(c.raised || 0) + Number(c.offlineRaised || 0);
  const goal = Number(c.goal || 0);
  const pct = Math.min(100, Math.round((raised / Math.max(goal, 1)) * 100));
  return (
    <div className="glow group flex flex-col reveal">
      <Link href={`/causes/${c.slug}`} className="relative block m-3 mb-0 rounded-[22px] overflow-hidden">
        <Pic src={c.image} alt={c.title} ratio="aspect-[16/10]" />
        {c.category && <span className="absolute top-3 left-3 chip-glass px-3 py-1 rounded-full text-xs font-bold text-primary shadow-sm">{c.category}</span>}
        <span className="absolute top-3 right-3 w-12 h-12 rounded-full grid place-items-center shadow-md" style={{ background: `conic-gradient(var(--c-primary) ${pct * 3.6}deg, rgb(255 255 255 / .85) 0)` }}>
          <span className="w-9 h-9 rounded-full bg-white grid place-items-center text-[11px] font-extrabold text-ink">{pct}%</span>
        </span>
      </Link>
      <div className="p-5 pt-4 flex flex-col flex-1">
        <h3 className="line-clamp-2 text-[1.15rem]"><Link href={`/causes/${c.slug}`} className="hover:text-primary transition">{c.title}</Link></h3>
        <p className="text-muted text-[15px] mt-2 line-clamp-2 flex-1">{c.summary}</p>
        <div className="mt-4"><Progress raised={raised} goal={goal} /></div>
        <div className="flex gap-2 mt-5">
          <Link href={`/donate?cause=${c.slug}`} className="btn btn-primary flex-1"><Heart size={16} fill="currentColor" /> Donate now</Link>
          <Link href={`/causes/${c.slug}`} aria-label="Read more" className="btn btn-ghost !px-4"><ArrowRight size={18} /></Link>
        </div>
      </div>
    </div>
  );
}

export function PostCard({ p }: { p: any }) {
  const mins = Math.max(2, Math.round(String(p.content || p.excerpt || "").replace(/<[^>]+>/g, " ").split(/\s+/).length / 200));
  return (
    <Link href={`/blog/${p.slug}`} className="glow group flex flex-col reveal">
      <div className="relative m-3 mb-0 rounded-[22px] overflow-hidden">
        <Pic src={p.cover} alt={p.title} ratio="aspect-[16/10]" />
        <span className="absolute bottom-3 left-3 chip-glass px-3 py-1 rounded-full text-[11px] font-bold">{fmtDate(p.publishedAt)} · {mins} min read</span>
      </div>
      <div className="p-5 pt-4 flex-1 flex flex-col">
        <div className="text-xs font-bold uppercase tracking-wider text-gradient">{p.category}</div>
        <h3 className="mt-2 line-clamp-2 group-hover:text-primary transition">{p.title}</h3>
        <p className="text-muted text-[15px] mt-2 line-clamp-3 flex-1">{p.excerpt}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-primary text-sm">Read story <ArrowRight size={15} className="group-hover:translate-x-1 transition" /></span>
      </div>
    </Link>
  );
}

export function EventCard({ e }: { e: any }) {
  const d = e.date ? new Date(e.date) : null;
  return (
    <Link href={`/events/${e.slug}`} className="glow group flex flex-col reveal">
      <div className="relative m-3 mb-0 rounded-[22px] overflow-hidden">
        <Pic src={e.image} alt={e.title} ratio="aspect-[4/3]" />
        {d && (
          <div className="absolute top-3 left-3 chip-glass rounded-2xl px-3 py-1.5 text-center shadow">
            <div className="text-xl font-extrabold font-head text-gradient leading-none">{d.getDate()}</div>
            <div className="text-[10px] uppercase font-bold tracking-wider">{d.toLocaleString("en", { month: "short" })}</div>
          </div>
        )}
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gradient-brand text-white shadow">{e.kind}</span>
      </div>
      <div className="p-5 pt-4 flex-1 flex flex-col">
        <h3 className="line-clamp-2 group-hover:text-primary transition text-[1.08rem]">{e.title}</h3>
        <div className="flex flex-wrap gap-3 text-sm text-muted mt-2">
          {e.date && <span className="flex items-center gap-1"><CalendarDays size={14} />{fmtDate(e.date)}</span>}
          {e.location && <span className="flex items-center gap-1"><MapPin size={14} />{e.location}</span>}
        </div>
        <span className="mt-auto pt-4 inline-flex items-center gap-1.5 font-semibold text-primary text-sm">View details <ArrowRight size={15} className="group-hover:translate-x-1 transition" /></span>
      </div>
    </Link>
  );
}

export function ProgramCard({ p, i = 0 }: { p: any; i?: number }) {
  return (
    <Link href={`/focus-areas/${p.slug}`} className="group relative block rounded-[28px] overflow-hidden min-h-[340px] reveal shadow-[0_20px_45px_-25px_rgba(0,0,0,.45)]" style={{ transitionDelay: `${i * 70}ms` }}>
      <div className="absolute inset-0 bg-gradient-brand" />
      {p.image && <img src={p.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover text-transparent group-hover:scale-110 transition duration-[1200ms]" />}
      <div className="absolute inset-0 transition duration-500" style={{ background: `linear-gradient(180deg, transparent 20%, color-mix(in srgb, ${p.color} 55%, #000) 100%)` }} />
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500" style={{ background: `linear-gradient(180deg, color-mix(in srgb, ${p.color} 35%, transparent), color-mix(in srgb, ${p.color} 85%, #000))` }} />
      <span className="absolute top-5 left-5 w-12 h-12 rounded-2xl chip-glass grid place-items-center shadow" style={{ color: p.color }}><Icon name={p.icon} size={22} /></span>
      <span className="absolute top-4 right-5 font-head font-extrabold text-5xl text-white/25">{String(i + 1).padStart(2, "0")}</span>
      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
        <h3 className="text-white text-xl md:text-2xl">{p.title}</h3>
        <p className="text-white/85 text-[15px] mt-2 line-clamp-2 max-h-0 opacity-0 group-hover:max-h-24 group-hover:opacity-100 transition-all duration-500">{p.summary}</p>
        <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider">Know more <span className="w-8 h-8 rounded-full bg-white/20 grid place-items-center group-hover:bg-white group-hover:text-ink transition"><ArrowRight size={15} /></span></span>
      </div>
    </Link>
  );
}
