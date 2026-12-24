"use client";
// Partners: logo cards that auto-slide when there are more than fit in a row.
// Clicking a card opens a public "partner card" (logo, name, type, about, areas, website). No personal details are ever shown.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X, ExternalLink, Handshake, CalendarDays, ArrowRight, Sparkles } from "lucide-react";
import { cx } from "@/lib/utils";

export type Partner = { id: string; name: string; logo?: string; url?: string; category?: string; since?: string; about?: string; areas?: string[] };

export default function PartnerShowcase({ partners, showJoin = true, showAll = true }: { partners: Partner[]; showJoin?: boolean; showAll?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [hover, setHover] = useState(false);
  const [overflow, setOverflow] = useState(false);

  useEffect(() => {
    const el = track.current; if (!el) return;
    const upd = () => setOverflow(el.scrollWidth > el.clientWidth + 4);
    upd(); window.addEventListener("resize", upd); return () => window.removeEventListener("resize", upd);
  }, [partners.length]);

  const go = (d: number) => {
    const el = track.current; if (!el) return;
    const w = (el.firstElementChild as HTMLElement)?.offsetWidth || 260;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    if (d > 0 && end) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (d < 0 && el.scrollLeft <= 4) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    else el.scrollBy({ left: d * (w + 20), behavior: "smooth" });
  };
  useEffect(() => {
    if (!overflow || hover || open !== null) return;
    const t = setInterval(() => go(1), 3500);
    return () => clearInterval(t);
  }, [overflow, hover, open]);

  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") setOpen((i) => (i! + 1) % partners.length); if (e.key === "ArrowLeft") setOpen((i) => (i! - 1 + partners.length) % partners.length); };
    document.body.style.overflow = "hidden"; window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [open, partners.length]);

  const p = open !== null ? partners[open] : null;

  return (
    <div className="text-ink">
      {partners.length > 0 && (
        <div className="relative" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onTouchStart={() => setHover(true)}>
          <div ref={track} className={cx("flex gap-4 md:gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth py-3 -mx-1 px-1", !overflow && "justify-center")}>
            {partners.map((r, i) => (
              <button key={r.id} type="button" onClick={() => setOpen(i)} aria-label={`About ${r.name}`}
                className="group snap-start shrink-0 w-[calc((100%-1rem)/2)] md:w-[calc((100%-3.75rem)/4)] glow p-5 min-h-40 flex flex-col items-center justify-center gap-3 text-center hover:-translate-y-1 transition">
                <span className="h-20 w-full grid place-items-center">
                  {r.logo
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={r.logo} alt={r.name} loading="lazy" decoding="async" className="max-h-20 max-w-[85%] object-contain group-hover:scale-105 transition duration-500" />
                    : <span className="w-16 h-16 rounded-2xl bg-gradient-brand text-white grid place-items-center font-head font-bold text-2xl">{r.name.charAt(0)}</span>}
                </span>
                <span className="text-sm font-semibold leading-snug line-clamp-2">{r.name}</span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-primary opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition inline-flex items-center gap-1">View details <ArrowRight size={12} /></span>
              </button>
            ))}
          </div>
          {overflow && (
            <>
              <button type="button" onClick={() => go(-1)} aria-label="Previous partners" className="hidden md:grid absolute -left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white shadow-xl place-items-center hover:scale-105 transition"><ChevronLeft size={20} /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next partners" className="hidden md:grid absolute -right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white shadow-xl place-items-center hover:scale-105 transition"><ChevronRight size={20} /></button>
            </>
          )}
        </div>
      )}

      {(showJoin || showAll) && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {overflow && <button type="button" onClick={() => go(-1)} aria-label="Previous" className="md:hidden w-11 h-11 rounded-full bg-white shadow grid place-items-center"><ChevronLeft size={18} /></button>}
          {showJoin && <Link href="/join-as-a-partner" className="btn btn-primary"><Handshake size={18} /> Join as a partner</Link>}
          {showAll && partners.length > 0 && <Link href="/partners" className="btn btn-ghost">All partners <ArrowRight size={16} /></Link>}
          {overflow && <button type="button" onClick={() => go(1)} aria-label="Next" className="md:hidden w-11 h-11 rounded-full bg-white shadow grid place-items-center"><ChevronRight size={18} /></button>}
        </div>
      )}

      {p && (
        <div className="fixed inset-0 z-[90] grid place-items-center p-4 bg-black/55 backdrop-blur-sm animate-[fadeIn_.2s_ease]" onClick={() => setOpen(null)} role="dialog" aria-modal="true" aria-label={p.name}>
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[28px] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-28 bg-gradient-brand">
              <Sparkles className="absolute right-6 top-5 text-white/30" size={42} />
              <span className="absolute left-6 top-5 text-[11px] font-bold uppercase tracking-[.18em] text-white/90">Our partner</span>
              <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute right-3 top-3 w-10 h-10 rounded-full bg-white/20 text-white grid place-items-center hover:bg-white/35"><X size={18} /></button>
            </div>
            <div className="px-6 pb-6 -mt-14 text-center">
              <span className="mx-auto w-28 h-28 rounded-3xl bg-white shadow-xl ring-4 ring-white grid place-items-center p-3">
                {p.logo
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={p.logo} alt="" className="max-w-full max-h-full object-contain" />
                  : <span className="font-head font-extrabold text-4xl text-gradient">{p.name.charAt(0)}</span>}
              </span>
              <h3 className="mt-4 text-2xl leading-tight">{p.name}</h3>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {p.category && <span className="text-xs font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">{p.category}</span>}
                {p.since && <span className="text-xs font-bold px-3 py-1 rounded-full bg-black/5 text-muted inline-flex items-center gap-1"><CalendarDays size={12} /> Partner since {p.since}</span>}
              </div>
              <p className="mt-4 text-muted leading-relaxed">{p.about || `${p.name} works alongside CCRAF to support resilient, empowered communities.`}</p>
              {!!p.areas?.length && (
                <div className="mt-5 text-left">
                  <b className="block text-xs uppercase tracking-wider text-muted mb-2">Working together on</b>
                  <div className="flex flex-wrap gap-2">{p.areas.map((a) => <span key={a} className="text-xs px-3 py-1.5 rounded-full border border-black/10 bg-surface">{a}</span>)}</div>
                </div>
              )}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {p.url && <a href={p.url.startsWith("http") ? p.url : `https://${p.url}`} target="_blank" rel="noreferrer" className="btn btn-primary !py-2.5 text-sm"><ExternalLink size={16} /> Visit website</a>}
                <Link href="/join-as-a-partner" className="btn btn-ghost !py-2.5 text-sm" onClick={() => setOpen(null)}><Handshake size={16} /> Partner with us</Link>
              </div>
              {partners.length > 1 && (
                <div className="mt-6 pt-4 border-t border-black/5 flex items-center justify-between text-sm">
                  <button type="button" onClick={() => setOpen((open! - 1 + partners.length) % partners.length)} className="inline-flex items-center gap-1 font-semibold hover:text-primary"><ChevronLeft size={16} /> Previous</button>
                  <span className="text-muted">{open! + 1} / {partners.length}</span>
                  <button type="button" onClick={() => setOpen((open! + 1) % partners.length)} className="inline-flex items-center gap-1 font-semibold hover:text-primary">Next <ChevronRight size={16} /></button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
