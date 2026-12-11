"use client";
// Click any photo marked zoomable (or inside an article) to see it full-size, uncropped.
// Arrow keys / swipe to move through the photos of the same section; Esc to close.
import { useEffect, useState, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Download } from "lucide-react";

type Item = { src: string; alt: string };

export default function Lightbox() {
  const [items, setItems] = useState<Item[]>([]);
  const [i, setI] = useState(-1);
  const close = useCallback(() => setI(-1), []);
  const go = useCallback((d: number) => setI((x) => (x < 0 ? x : (x + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    const pick = (el: HTMLImageElement): Item => ({ src: el.dataset.full || el.currentSrc || el.src, alt: el.alt || "" });
    const onClick = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!(t instanceof HTMLImageElement)) return;
      const zoomable = t.dataset.zoom !== undefined || t.closest(".prose-c");
      if (!zoomable || t.closest("a[href]:not([href^='#'])")) return; // links keep working
      e.preventDefault();
      const scope = t.closest("section, article, main") || document.body;
      const list = [...scope.querySelectorAll<HTMLImageElement>("img[data-zoom], .prose-c img")].filter((x, k, a) => a.findIndex((y) => (y.dataset.zoom || y.src) === (x.dataset.zoom || x.src)) === k && !x.closest("a[href]:not([href^='#'])"));
      const idx = list.findIndex((x) => (x.dataset.zoom || x.src) === (t.dataset.zoom || t.src));
      setItems(list.map(pick)); setI(Math.max(0, idx));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (i < 0) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    window.addEventListener("keydown", k);
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = o; };
  }, [i, close, go]);

  if (i < 0 || !items[i]) return null;
  const it = items[i];
  let sx = 0;
  return (
    <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[200] bg-black/90 flex flex-col page-enter" onClick={close}
      onTouchStart={(e) => (sx = e.touches[0].clientX)} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); }}>
      <div className="flex items-center justify-between p-3 text-white/90 text-sm" onClick={(e) => e.stopPropagation()}>
        <span>{items.length > 1 ? `${i + 1} / ${items.length}` : ""}</span>
        <span className="flex gap-2">
          <a href={it.src} download className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center" aria-label="Download"><Download size={18} /></a>
          <button onClick={close} className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 grid place-items-center" aria-label="Close"><X size={20} /></button>
        </span>
      </div>
      <div className="flex-1 min-h-0 relative flex items-center justify-center px-3 md:px-16 pb-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={it.src} src={it.src} alt={it.alt} className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" onClick={(e) => e.stopPropagation()} />
        {items.length > 1 && <>
          <button onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute left-2 md:left-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white grid place-items-center" aria-label="Previous"><ChevronLeft /></button>
          <button onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute right-2 md:right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white grid place-items-center" aria-label="Next"><ChevronRight /></button>
        </>}
      </div>
      {it.alt && <p className="text-center text-white/80 text-sm pb-4 px-4">{it.alt}</p>}
    </div>
  );
}
