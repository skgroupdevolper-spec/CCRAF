import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Heart, ChevronRight } from "lucide-react";
import Icon from "../Icon";
import Img from "../Img";
import { inr, fmtDate, cx } from "@/lib/utils";

const FALLBACK = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='#fdba74'/><stop offset='1' stop-color='#f0abfc'/></linearGradient></defs><rect width='400' height='300' fill='url(#g)'/></svg>`);
export const img = (u?: string) => u || FALLBACK;

/** Shows the WHOLE image — never cropped — in its original sharpness. */
export function Pic({ src, alt = "", className = "", ratio = "aspect-[4/3]", hover = true, priority = false, zoom = true, sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" }: { src?: string; alt?: string; className?: string; ratio?: string; hover?: boolean; priority?: boolean; zoom?: boolean; sizes?: string }) {
  const u = img(src);
  // "auto" = hero / banner / side-by-side images: the frame takes the image's own shape (no empty bands, no blur).
  if (ratio === "auto") return <Img src={u} alt={alt} priority={priority} zoom={zoom} sizes={sizes} className={cx("block w-full h-auto", hover && "group-hover:scale-[1.03] transition duration-700", className)} />;
  // everywhere else (cards, galleries, team) every frame has the same 4:3 shape and the whole image fits inside
  return (
    <div className={cx("pic relative overflow-hidden aspect-[4/3]", className)}>
      <Img src={u} alt="" aria-hidden sizes="64px" maxW={320} className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-60 saturate-150 pointer-events-none" />
      <Img src={u} alt={alt} priority={priority} zoom={zoom} sizes={sizes} className={cx("relative w-full h-full object-contain text-transparent drop-shadow-[0_6px_14px_rgba(0,0,0,.18)]", hover && "group-hover:scale-[1.03] transition duration-700")} />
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
          {image && <div className="hidden lg:block rounded-3xl overflow-hidden shadow-2xl ring-4 ring-white/30 bg-white"><Pic src={image} alt={title} ratio="auto" hover={false} priority zoom sizes="380px" /></div>}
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
  const upcoming = !!d && d.getTime() >= new Date(new Date().toDateString()).getTime();
  return (
    <Link href={`/events/${e.slug}`} className="glow group flex flex-col reveal hover:-translate-y-1.5 transition duration-300">
      <div className="relative m-3 mb-0 rounded-[22px] overflow-hidden">
        <Pic src={e.image} alt={e.title} />
        {d && (
          <div className="absolute top-3 left-3 rounded-2xl overflow-hidden shadow-lg text-center bg-white min-w-[56px]">
            <div className="bg-gradient-brand text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5">{d.toLocaleString("en", { month: "short" })}</div>
            <div className="text-2xl font-extrabold font-head leading-none px-2 pt-1 text-ink">{d.getDate()}</div>
            <div className="text-[10px] font-semibold text-muted pb-1">{d.getFullYear()}</div>
          </div>
        )}
        <span className={cx("absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow inline-flex items-center gap-1.5", upcoming ? "bg-white text-ink" : "bg-black/55 text-white backdrop-blur")}>
          {upcoming && <span className="relative flex w-2 h-2"><span className="absolute inset-0 rounded-full bg-red-500 animate-ping" /><span className="relative w-2 h-2 rounded-full bg-red-500" /></span>}
          {upcoming ? "Upcoming" : e.kind === "project" ? "Project" : "Completed"}
        </span>
      </div>
      <div className="p-5 pt-4 flex-1 flex flex-col">
        <h3 className="line-clamp-2 group-hover:text-primary transition text-[1.08rem] leading-snug">{e.title}</h3>
        {e.summary && <p className="text-muted text-sm mt-2 line-clamp-2">{e.summary}</p>}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-muted mt-3">
          {e.date && <span className="flex items-center gap-1"><CalendarDays size={14} className="text-primary" />{fmtDate(e.date)}</span>}
          {e.location && <span className="flex items-center gap-1 min-w-0"><MapPin size={14} className="text-primary shrink-0" /><span className="truncate">{e.location}</span></span>}
        </div>
        <span className="mt-auto pt-4 border-t border-black/5 flex items-center justify-between font-semibold text-primary text-sm">
          {upcoming && e.registrationUrl ? "Register / details" : "View details"}
          <span className="w-8 h-8 rounded-full bg-primary/10 grid place-items-center group-hover:bg-gradient-brand group-hover:text-white transition"><ArrowRight size={15} className="group-hover:translate-x-0.5 transition" /></span>
        </span>
      </div>
    </Link>
  );
}

/** Focus-area card: a CSS-only 3D animated icon (no photo, no WebGL) — light and instant. */
export function ProgramCard({ p, i = 0 }: { p: any; i?: number }) {
  const c = p.color || "var(--c-primary)";
  return (
    <Link href={`/focus-areas/${p.slug}`} className="fa-card group card overflow-hidden flex flex-col reveal" style={{ transitionDelay: `${i * 70}ms`, ["--fa" as any]: c }}>
      <div className="fa-stage" aria-hidden>
        <span className="fa-ring" />
        <span className="fa-ring fa-ring2" />
        <span className="fa-obj" style={{ animationDelay: `${-i * 0.7}s` }}>
          <span className="fa-face"><Icon name={p.icon} size={44} /></span>
        </span>
        <span className="fa-shadow" style={{ animationDelay: `${-i * 0.7}s` }} />
        <span className="fa-num">{String(i + 1).padStart(2, "0")}</span>
      </div>
      <div className="p-5 md:p-6 flex flex-col flex-1">
        <h3 className="text-lg md:text-xl">{p.title}</h3>
        {p.summary && <p className="text-muted text-[15px] mt-2 line-clamp-3 flex-1">{p.summary}</p>}
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: c }}>Know more <ArrowRight size={15} className="group-hover:translate-x-1 transition" /></span>
      </div>
    </Link>
  );
}
