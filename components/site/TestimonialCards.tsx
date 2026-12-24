"use client";
// Testimonial cards in a carousel; clicking one opens the full story in a popup with previous / next.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Quote as QuoteIcon, X, ChevronLeft, ChevronRight } from "lucide-react";
import Icon from "../Icon";
import { Carousel } from "./Fx";

export type Testimonial = { id: string | number; name: string; role?: string; quote: string; photo?: string; icon?: string };

export const personInitials = (n: string) => n.replace(/^(Dr\.?|Prof\.?|Sh\.?|Shri|Smt\.?|Shrimati|Ms\.?|Mrs\.?|Mr\.?|Er\.?)\s+/i, "").replace(/\(.*?\)/g, "").split(/\s+/).filter((w) => /^[A-Za-z\u0900-\u097F]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "★";

function Avatar({ t, size = 56 }: { t: Testimonial; size?: number }) {
  return (
    <span className="shrink-0 rounded-full p-[3px] bg-gradient-brand shadow-md" style={{ width: size, height: size }}>
      {t.photo
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={t.photo} alt="" loading="lazy" className="w-full h-full rounded-full object-cover bg-white" />
        : t.icon ? <span className="w-full h-full rounded-full bg-white grid place-items-center text-primary"><Icon name={t.icon} size={Math.round(size * 0.42)} /></span>
        : <span className="w-full h-full rounded-full bg-white grid place-items-center font-head font-extrabold" style={{ fontSize: size * 0.32 }}><span className="text-gradient">{personInitials(t.name)}</span></span>}
    </span>
  );
}

export default function TestimonialCards({ items }: { items: Testimonial[] }) {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") setOpen((i) => (i! + 1) % items.length); if (e.key === "ArrowLeft") setOpen((i) => (i! - 1 + items.length) % items.length); };
    document.body.style.overflow = "hidden"; window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [open, items.length]);
  const t = open !== null ? items[open] : null;

  return (
    <div className="text-ink">
      <Carousel>
        {items.map((it, i) => (
          <figure key={it.id} className="glow p-7 relative text-ink h-full flex flex-col cursor-pointer group" onClick={() => setOpen(i)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpen(i))} aria-label={`Read ${it.name}'s full testimonial`}>
            <QuoteIcon className="absolute top-5 right-5 text-primary/15" size={56} />
            <blockquote className="text-[1.05rem] leading-relaxed pr-8 flex-1 line-clamp-5">{it.quote}</blockquote>
            <span className="mt-3 text-sm font-bold text-primary group-hover:underline">Read more →</span>
            <figcaption className="mt-5 pt-5 border-t border-black/5 flex items-center gap-3">
              <Avatar t={it} />
              <span className="min-w-0"><b className="block leading-tight">{it.name}</b><span className="block text-sm text-muted leading-snug mt-0.5 line-clamp-2">{it.role}</span></span>
            </figcaption>
          </figure>
        ))}
      </Carousel>

      {t && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[200] grid place-items-center p-4 bg-black/55 backdrop-blur-sm" onClick={() => setOpen(null)} role="dialog" aria-modal="true" aria-label={`${t.name} testimonial`}>
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-white shadow-2xl p-7 md:p-10" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute right-4 top-4 w-10 h-10 rounded-full bg-black/5 grid place-items-center hover:bg-black/10"><X size={18} /></button>
            <div className="flex items-center gap-4 pr-10">
              <Avatar t={t} size={76} />
              <div className="min-w-0"><h3 className="text-xl md:text-2xl leading-tight">{t.name}</h3>{t.role && <p className="text-muted mt-1 leading-snug">{t.role}</p>}</div>
            </div>
            <QuoteIcon className="mt-6 text-primary" size={40} />
            <blockquote className="mt-2 text-lg md:text-xl leading-relaxed font-head">{t.quote}</blockquote>
            {items.length > 1 && (
              <div className="mt-8 pt-4 border-t border-black/5 flex items-center justify-between text-sm">
                <button type="button" onClick={() => setOpen((open! - 1 + items.length) % items.length)} className="inline-flex items-center gap-1 font-semibold hover:text-primary"><ChevronLeft size={16} /> Previous</button>
                <span className="text-muted">{open! + 1} / {items.length}</span>
                <button type="button" onClick={() => setOpen((open! + 1) % items.length)} className="inline-flex items-center gap-1 font-semibold hover:text-primary">Next <ChevronRight size={16} /></button>
              </div>
            )}
          </div>
        </div>, document.body)}
    </div>
  );
}
