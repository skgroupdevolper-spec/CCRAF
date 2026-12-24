"use client";
// Reel slider: tall 9:16 cards, 4 at a time on desktop (3 on tablet, ~1.7 on phones). Used for Instagram and YouTube.
// Arrows / swipe move one page. Works with live API posts or with pinned reel links (Instagram embed).
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, ExternalLink } from "lucide-react";
import { cx } from "@/lib/utils";

export type Reel = { key: string; link: string; embed?: string; image?: string; video?: string; caption?: string; isVideo?: boolean; yt?: string; short?: boolean };

// ---- One video at a time, across every slider on the page ----
// A "media-play" event names the card that just started; every other card stops.
// Clicks inside cross-origin players (Instagram/YouTube iframes) are detected through window blur.
const PLAY_EVT = "ccraf-media-play";
export const announcePlay = (id: string) => window.dispatchEvent(new CustomEvent(PLAY_EVT, { detail: id }));
let wired = false;
function wireGlobal() {
  if (wired || typeof window === "undefined") return; wired = true;
  window.addEventListener("blur", () => setTimeout(() => {
    const el = document.activeElement as HTMLElement | null;
    if (el?.tagName === "IFRAME" && el.dataset.mediaId) { announcePlay(el.dataset.mediaId); el.blur(); } // blur so the next click on another player is detected too
  }, 0));
  document.addEventListener("play", (e) => {
    const v = e.target as HTMLVideoElement;
    document.querySelectorAll("video").forEach((o) => { if (o !== v && !o.paused) o.pause(); });
    announcePlay(v.dataset.mediaId || "native-video");
  }, true);
}

export default function ReelSlider({ reels, brand = "instagram" }: { reels: Reel[]; brand?: "instagram" | "youtube" }) {
  const dot = brand === "youtube" ? "#ff0000" : "linear-gradient(90deg,#f9ce34,#ee2a7b,#6228d7)";
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [playing, setPlaying] = useState<string | null>(null);
  const active = useRef<string | null>(null); // Instagram embed that was last started
  const [resets, setResets] = useState<Record<string, number>>({});

  useEffect(() => {
    wireGlobal();
    const on = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setPlaying((cur) => (cur && cur !== id ? null : cur));
      const cur = active.current;
      if (cur && cur !== id) setResets((r) => ({ ...r, [cur]: (r[cur] || 0) + 1 })); // reload the old Instagram player = stop it
      active.current = reels.some((r) => r.key === id && r.embed) ? id : null;
    };
    window.addEventListener(PLAY_EVT, on);
    return () => window.removeEventListener(PLAY_EVT, on);
  }, [reels]);
  const play = (key: string) => { announcePlay(key); setPlaying(key); };

  useEffect(() => {
    const el = track.current; if (!el) return;
    const upd = () => { setPages(Math.max(1, Math.round(el.scrollWidth / el.clientWidth))); setPage(Math.round(el.scrollLeft / el.clientWidth)); };
    upd(); el.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd);
    return () => { el.removeEventListener("scroll", upd); window.removeEventListener("resize", upd); };
  }, [reels.length]);
  const go = (d: number) => { const el = track.current; if (el) el.scrollBy({ left: d * el.clientWidth, behavior: "smooth" }); };
  if (!reels.length) return null;

  return (
    <div className="relative text-ink">
      <div ref={track} className="flex gap-4 md:gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth pb-2">
        {reels.map((r) => (
          <article key={r.key} className="reel-card snap-start shrink-0 w-[58%] sm:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]">
            <div className="relative aspect-[9/16] rounded-[22px] overflow-hidden bg-black shadow-[0_20px_40px_-22px_rgba(0,0,0,.6)] ring-1 ring-black/5">
              {r.yt ? (
                playing === r.key ? (
                  <iframe data-media-id={r.key} src={`https://www.youtube-nocookie.com/embed/${r.yt}?autoplay=1&rel=0&playsinline=1`} title={r.caption || "YouTube video"} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
                    className={cx("absolute left-0 w-full border-0", r.short ? "inset-0 h-full" : "top-1/2 -translate-y-1/2 aspect-video")} />
                ) : (
                  <button type="button" onClick={() => play(r.key)} className="absolute inset-0 group" aria-label={`Play ${r.caption || "video"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://i.ytimg.com/vi/${r.yt}/hqdefault.jpg`} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-70" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.short ? `https://i.ytimg.com/vi/${r.yt}/oar2.jpg` : `https://i.ytimg.com/vi/${r.yt}/hqdefault.jpg`} alt={r.caption || ""} loading="lazy" decoding="async"
                      onError={(e) => { const t = e.target as HTMLImageElement; if (!t.src.includes("hqdefault")) t.src = `https://i.ytimg.com/vi/${r.yt}/hqdefault.jpg`; }}
                      className={cx("absolute left-0 w-full group-hover:scale-105 transition duration-700", r.short ? "inset-0 h-full object-cover" : "top-1/2 -translate-y-1/2 aspect-video object-cover")} />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />
                    <span className="absolute inset-0 grid place-items-center"><span className="w-14 h-14 rounded-full bg-[#ff0000] text-white grid place-items-center shadow-xl group-hover:scale-110 transition"><Play size={22} fill="currentColor" className="ml-1" /></span></span>
                    {r.short && <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-[#ff0000] text-white">Short</span>}
                    {r.caption && <span className="absolute left-0 right-0 bottom-0 p-3.5 text-left text-white text-[13px] font-semibold leading-snug line-clamp-3">{r.caption}</span>}
                  </button>
                )
              ) : r.embed ? (
                // Instagram embed: header is shifted out of view so the reel fills the tall card
                // Instagram shows reels inside a 4:5 frame with black side bars; zooming by 16/9 ÷ 5/4 makes the video fill the 9:16 card exactly
                <iframe key={`${r.key}-${resets[r.key] || 0}`} data-media-id={r.key} src={`https://www.instagram.com/${r.embed}/embed/`} title="Instagram reel" loading="lazy" scrolling="no"
                  className="absolute left-0 top-0 w-full border-0 bg-black origin-top" style={{ height: 1400, transform: "translateY(calc(-54px * 1.4222)) scale(1.4222)" }} allow="autoplay; encrypted-media; picture-in-picture" />
              ) : playing === r.key && r.video ? (
                <video data-media-id={r.key} src={r.video} poster={r.image} autoPlay controls playsInline className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <button type="button" onClick={() => (r.video ? play(r.key) : window.open(r.link, "_blank"))} className="absolute inset-0 group" aria-label="Play reel">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.image && <img src={r.image} alt={r.caption?.slice(0, 80) || "Instagram post"} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition duration-700" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />
                  {r.isVideo && <span className="absolute inset-0 grid place-items-center"><span className="w-16 h-16 rounded-full bg-white/25 backdrop-blur text-white grid place-items-center group-hover:scale-110 transition"><Play size={26} fill="currentColor" className="ml-1" /></span></span>}
                  {r.caption && <span className="absolute left-0 right-0 bottom-0 p-4 text-left text-white text-sm leading-snug line-clamp-3">{r.caption}</span>}
                </button>
              )}
              <a href={r.link} target="_blank" rel="noreferrer" aria-label={brand === "youtube" ? "Open on YouTube" : "Open on Instagram"} className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 text-ink grid place-items-center shadow hover:scale-110 transition"><ExternalLink size={15} /></a>
            </div>
          </article>
        ))}
      </div>
      {pages > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} disabled={page === 0} aria-label="Previous reels" className="hidden md:grid absolute -left-5 top-[45%] -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white shadow-xl place-items-center disabled:opacity-0 transition hover:scale-105"><ChevronLeft /></button>
          <button type="button" onClick={() => go(1)} disabled={page >= pages - 1} aria-label="Next reels" className="hidden md:grid absolute -right-5 top-[45%] -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white shadow-xl place-items-center disabled:opacity-0 transition hover:scale-105"><ChevronRight /></button>
          <div className="flex justify-center items-center gap-3 mt-5">
            <button type="button" onClick={() => go(-1)} aria-label="Previous" className="md:hidden w-10 h-10 rounded-full bg-white shadow grid place-items-center"><ChevronLeft size={18} /></button>
            {Array.from({ length: pages }).map((_, k) => (
              <button key={k} type="button" aria-label={`Page ${k + 1}`} onClick={() => track.current?.scrollTo({ left: k * track.current.clientWidth, behavior: "smooth" })}
                className={cx("h-2 rounded-full transition-all", k === page ? "w-7" : "w-2 bg-black/20")} style={k === page ? { background: dot } : undefined} />
            ))}
            <button type="button" onClick={() => go(1)} aria-label="Next" className="md:hidden w-10 h-10 rounded-full bg-white shadow grid place-items-center"><ChevronRight size={18} /></button>
          </div>
        </>
      )}
    </div>
  );
}
