"use client";
// One big player + a strip of 3 thumbnails. Clicking a thumbnail puts it in the big player;
// arrows (and swipe) move to the previous / next item. Used for YouTube and Instagram.
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, ExternalLink } from "lucide-react";
import { cx } from "@/lib/utils";

export type ShowItem = {
  key: string;
  kind: "youtube" | "ig-embed" | "ig-media";
  title?: string;
  date?: string;
  thumb?: string;
  url: string;        // youtube id, instagram embed path, or media url
  link: string;       // open on YouTube / Instagram
  isVideo?: boolean;
};

const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");

export default function MediaShowcase({ items, accent, brand, openLabel }: { items: ShowItem[]; accent: string; brand: "youtube" | "instagram"; openLabel: string }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const n = items.length;
  const touch = useRef(0);
  const go = (d: number) => { setI((x) => (x + d + n) % n); setPlaying(false); };
  const pick = (k: number) => { setI(k); setPlaying(brand === "youtube"); };
  useEffect(() => setPlaying(false), [n]);
  if (!n) return null;
  const cur = items[i];
  // three thumbnails that follow the current one
  const strip = Array.from({ length: Math.min(3, n - 1 || 1) }, (_, k) => (n === 1 ? 0 : (i + 1 + k) % n));

  const stage = (() => {
    if (cur.kind === "youtube") {
      return playing ? (
        <iframe key={cur.url} className="absolute inset-0 w-full h-full" src={`https://www.youtube-nocookie.com/embed/${cur.url}?autoplay=1&rel=0&modestbranding=1`} title={cur.title || "YouTube video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="absolute inset-0 group" aria-label={`Play ${cur.title || "video"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${cur.url}/maxresdefault.jpg`} onError={(e) => { (e.target as HTMLImageElement).src = `https://i.ytimg.com/vi/${cur.url}/hqdefault.jpg`; }}
            alt={cur.title || ""} className="w-full h-full object-cover" loading="eager" decoding="async" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
          <span className="absolute inset-0 grid place-items-center">
            <span className="w-20 h-20 md:w-24 md:h-24 rounded-full grid place-items-center text-white shadow-2xl group-hover:scale-110 transition" style={{ background: accent }}><Play size={38} fill="currentColor" className="ml-1" /></span>
          </span>
          <span className="absolute left-0 right-0 bottom-0 p-4 md:p-6 text-left text-white">
            {cur.date && <span className="text-xs opacity-80">{fmt(cur.date)}</span>}
            <b className="block font-head text-lg md:text-2xl leading-snug line-clamp-2">{cur.title}</b>
          </span>
        </button>
      );
    }
    if (cur.kind === "ig-embed") return <iframe key={cur.url} src={`https://www.instagram.com/${cur.url}/embed/captioned/`} className="absolute inset-0 w-full h-full bg-white" title="Instagram post" loading="lazy" />;
    return cur.isVideo
      ? <video key={cur.url} src={cur.url} poster={cur.thumb} controls playsInline className="absolute inset-0 w-full h-full object-contain bg-black" />
      // eslint-disable-next-line @next/next/no-img-element
      : <img key={cur.url} src={cur.url} alt={cur.title || "Instagram post"} className="absolute inset-0 w-full h-full object-contain bg-black/5" />;
  })();

  const ratio = brand === "instagram" ? (cur.kind === "ig-embed" ? "aspect-[4/5] md:aspect-[16/11]" : "aspect-[4/5] md:aspect-[16/10]") : "aspect-video";

  return (
    <div className="text-ink" onTouchStart={(e) => (touch.current = e.touches[0].clientX)} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 60 && !playing) go(d < 0 ? 1 : -1); }}>
      <div className={cx("relative rounded-[24px] overflow-hidden bg-black shadow-[0_30px_60px_-30px_rgba(0,0,0,.55)]", ratio)}>
        {stage}
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous" className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-ink grid place-items-center shadow-lg transition hover:scale-105"><ChevronLeft /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next" className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-ink grid place-items-center shadow-lg transition hover:scale-105"><ChevronRight /></button>
            <span className="absolute top-3 right-3 z-10 text-xs font-semibold text-white bg-black/50 rounded-full px-2.5 py-1">{i + 1} / {n}</span>
          </>
        )}
      </div>

      <div className="flex items-start justify-between gap-3 mt-4">
        <div className="min-w-0">
          {cur.kind !== "youtube" && cur.title && <p className="text-sm text-muted line-clamp-2">{cur.title}</p>}
          {cur.kind === "youtube" && playing && <b className="font-head line-clamp-1">{cur.title}</b>}
        </div>
        <a href={cur.link} target="_blank" rel="noreferrer" className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: accent }}>{openLabel} <ExternalLink size={14} /></a>
      </div>

      {n > 1 && (
        <div className="relative mt-4">
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            {strip.map((k) => {
              const it = items[k];
              const th = it.kind === "youtube" ? `https://i.ytimg.com/vi/${it.url}/hqdefault.jpg` : it.thumb;
              return (
                <button key={it.key} type="button" onClick={() => pick(k)} className="group text-left min-w-0" aria-label={`Show ${it.title || "item"}`}>
                  <span className={cx("relative block rounded-2xl overflow-hidden bg-black/5 ring-2 ring-transparent group-hover:ring-[color:var(--ac)] transition", brand === "youtube" ? "aspect-video" : "aspect-square")} style={{ ["--ac" as any]: accent }}>
                    {th
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={th} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                      : <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-white text-xs font-semibold" style={{ background: `linear-gradient(${45 + k * 37}deg,#f9ce34,#ee2a7b,#6228d7)` }}><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>{it.title}</span>}
                    {(it.kind === "youtube" || it.isVideo) && <span className="absolute inset-0 grid place-items-center"><span className="w-10 h-10 rounded-full bg-black/55 text-white grid place-items-center group-hover:scale-110 transition"><Play size={16} fill="currentColor" className="ml-0.5" /></span></span>}
                  </span>
                  {it.title && it.kind !== "ig-embed" && <span className="block mt-2 text-xs md:text-sm font-medium leading-snug line-clamp-2">{it.title}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
