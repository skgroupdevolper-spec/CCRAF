"use client";
// Small client-side effects: scroll progress, back-to-top, rotating words, slideshow, carousel, team tabs, ring counters.
import { useEffect, useRef, useState, Children } from "react";
import { ArrowUp, ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "@/lib/utils";
import Img from "../Img";

export function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => { const h = document.documentElement; setP(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)); };
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return <div className="fixed top-0 left-0 right-0 h-[3px] z-[90] pointer-events-none no-print"><div className="h-full bg-gradient-brand origin-left" style={{ transform: `scaleX(${p})` }} /></div>;
}

export function BackToTop() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => { const h = document.documentElement; setP(h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)); };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (p < 0.08) return null;
  return (
    <button aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed z-40 right-4 bottom-[92px] w-[52px] h-[52px] rounded-full hidden lg:grid place-items-center shadow-xl no-print transition hover:scale-110 page-enter"
      style={{ background: `conic-gradient(var(--c-primary) ${p * 360}deg, rgb(255 255 255) 0)` }}>
      <span className="w-[44px] h-[44px] rounded-full bg-white grid place-items-center text-primary"><ArrowUp size={20} /></span>
    </button>
  );
}

export function WordRotator({ words, className }: { words: string[]; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => { if (words.length < 2) return; const t = setInterval(() => setI((x) => (x + 1) % words.length), 2600); return () => clearInterval(t); }, [words.length]);
  return (
    <span className={cx("relative inline-grid align-bottom", className)}>
      {words.map((w, k) => (
        <span key={w} className="col-start-1 row-start-1 text-gradient transition-all duration-700" style={{ opacity: k === i ? 1 : 0, transform: k === i ? "none" : "translateY(40%)", filter: k === i ? "none" : "blur(6px)" }}>{w}</span>
      ))}
    </span>
  );
}

/** Crossfading slideshow. The frame takes the shape of the current image, so every image is shown
 *  whole and sharp — never cropped, never blurred, no empty bands. */
export function Slideshow({ images, alt = "" }: { images: string[]; alt?: string; fit?: "cover" | "contain" }) {
  const [i, setI] = useState(0);
  const [ratios, setRatios] = useState<Record<number, number>>({});
  useEffect(() => { if (images.length < 2) return; const t = setInterval(() => setI((x) => (x + 1) % images.length), 4500); return () => clearInterval(t); }, [images.length]);
  const measure = (k: number, im: HTMLImageElement) => { if (im.naturalWidth && im.naturalHeight) setRatios((r) => (r[k] ? r : { ...r, [k]: im.naturalWidth / im.naturalHeight })); };
  const ratio = ratios[i] || ratios[0] || 4 / 3;
  return (
    <div className="relative overflow-hidden bg-white transition-[aspect-ratio] duration-700 ease-out" style={{ aspectRatio: String(ratio) }}>
      {images.map((src, k) => (
        <Img key={src + k} src={src} alt={k === 0 ? alt : ""} priority={k === 0} zoom sizes="(max-width: 1024px) 100vw, 640px"
          onLoad={(e) => measure(k, e.currentTarget)} ref={(el: HTMLImageElement | null) => { if (el?.complete) measure(k, el); }}
          className="absolute inset-0 w-full h-full object-contain transition-opacity duration-1000 ease-out cursor-zoom-in"
          style={{ opacity: k === i ? 1 : 0, zIndex: k === i ? 1 : 0 }} />
      ))}
      {images.length > 1 && (
        <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 z-10">
          {images.map((_, k) => <button key={k} aria-label={`Slide ${k + 1}`} onClick={() => setI(k)} className={cx("h-2 rounded-full transition-all shadow", k === i ? "w-6 bg-primary" : "w-2 bg-white/80")} />)}
        </div>
      )}
    </div>
  );
}

/** Horizontal snap carousel with arrow buttons + auto-play. */
export function Carousel({ children, auto = true, itemClass = "w-[86%] sm:w-[48%] lg:w-[32%]" }: { children: React.ReactNode; auto?: boolean; itemClass?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState(false);
  const go = (dir: number) => { const el = ref.current; if (!el) return; const w = (el.firstElementChild as HTMLElement)?.offsetWidth || 300; const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8; el.scrollTo({ left: dir > 0 && end ? 0 : el.scrollLeft + dir * (w + 24), behavior: "smooth" }); };
  useEffect(() => { if (!auto || hover) return; const t = setInterval(() => go(1), 5000); return () => clearInterval(t); }, [auto, hover]);
  return (
    <div className="relative" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div ref={ref} className="flex gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-6 pt-2 -mx-4 px-4 scroll-smooth">
        {Children.map(children, (c) => <div className={cx("snap-start shrink-0", itemClass)}>{c}</div>)}
      </div>
      <div className="flex justify-center gap-3 mt-2">
        <button aria-label="Previous" onClick={() => go(-1)} className="w-12 h-12 rounded-full grid place-items-center bg-surface shadow-lg hover:bg-primary hover:text-white transition"><ChevronLeft /></button>
        <button aria-label="Next" onClick={() => go(1)} className="w-12 h-12 rounded-full grid place-items-center bg-gradient-brand text-white shadow-lg hover:scale-105 transition"><ChevronRight /></button>
      </div>
    </div>
  );
}

/** Animated circular progress ring that counts up when scrolled into view. */
export function Ring({ value, suffix = "", pct = 100, color = "var(--c-primary)", size = 120 }: { value: number; suffix?: string; pct?: number; color?: string; size?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const start = performance.now();
      const tick = (n: number) => { const k = Math.min(1, (n - start) / 1800); setT(1 - Math.pow(1 - k, 3)); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { rootMargin: "0px 0px 10% 0px" });
    io.observe(el); return () => io.disconnect();
  }, []);
  const r = 52, c = 2 * Math.PI * r;
  return (
    <div ref={ref} className="relative mx-auto" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeOpacity=".08" strokeWidth="10" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - (pct / 100) * t)} />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-head font-extrabold text-2xl" style={{ color }}>{Math.round(value * t).toLocaleString("en-IN")}{suffix}</span>
    </div>
  );
}

/** Tabs that filter children by data-group. */
export function GroupTabs({ groups, children }: { groups: string[]; children: React.ReactNode }) {
  const [g, setG] = useState("All");
  return (
    <div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar justify-start md:justify-center mb-10 pb-1">
        {["All", ...groups].map((x) => (
          <button key={x} onClick={() => setG(x)} className={cx("btn !py-2.5 text-sm shrink-0", g === x ? "btn-primary" : "bg-surface shadow-sm hover:shadow")}>{x}</button>
        ))}
      </div>
      <div data-active={g} className="team-tabs">{children}</div>
      <style>{g === "All" ? "" : `.team-tabs [data-group]:not([data-group="${g.replace(/"/g, "")}"]){display:none}`}</style>
    </div>
  );
}
