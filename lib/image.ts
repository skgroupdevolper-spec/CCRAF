// Image helpers: always use the ORIGINAL (sharp) picture, then let Next.js resize it to the
// exact width the screen needs (fast WebP/AVIF, cached). Works for ccraf.com and uploaded files.
const WP = /^(https?:\/\/(?:www\.)?ccraf\.com\/wp-content\/uploads\/|\/uploads\/ccraf\/)(.+?)-\d{2,4}x\d{2,4}(\.(?:jpe?g|png|webp|gif))$/i;

/** WordPress thumbnails (e.g. photo-400x300.jpg) are small and blurry → use the original file. */
// When this app itself runs on ccraf.com (after the WordPress move), old media is served locally.
const SELF = /^https?:\/\/(www\.)?ccraf\.com$/i.test((process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, ""));
const local = (u: string) => (SELF ? u.replace(/^https?:\/\/(www\.)?ccraf\.com(?=\/wp-content\/uploads\/)/i, "") : u);

export function full(u?: string | null): string {
  if (!u) return "";
  const m = u.match(WP);
  if (!m) return local(u);
  // a local copy may only have the thumbnail, so use the original file
  return local(`https://ccraf.com/wp-content/uploads/${m[2]}${m[3]}`);
}

const WIDTHS = [640, 828, 1200, 1920];
const canOptimize = (u: string) => /^https?:\/\//.test(u) || (u.startsWith("/") && !u.startsWith("//") && !/\.svg($|\?)/i.test(u) && !u.includes("?"));

export function opt(u: string, w: number) {
  // own resizer with a permanent cache (survives redeploys) — see app/api/img/route.ts
  const ours = u.startsWith("/") || /^https?:\/\/(www\.)?ccraf\.com\//i.test(u);
  if (!ours) return canOptimize(u) && !/\.(svg|gif)($|\?)/i.test(u) ? `/_next/image?url=${encodeURIComponent(u)}&w=${w}&q=75` : u;
  return canOptimize(u) && !/\.(svg|gif)($|\?)/i.test(u) ? `/api/img?u=${encodeURIComponent(u)}&w=${w}` : u;
}

/** src + srcSet + sizes for a sharp, fast, responsive <img>. */
export function responsive(src?: string | null, sizes = "(max-width: 768px) 100vw, 50vw", maxW = 1920) {
  const u = full(src);
  if (!u || u.startsWith("data:") || !canOptimize(u) || /\.(svg|gif)($|\?)/i.test(u)) return { src: u };
  const ws = WIDTHS.filter((w) => w <= maxW);
  return { src: opt(u, ws[ws.length - 1] || 828), srcSet: ws.map((w) => `${opt(u, w)} ${w}w`).join(", "), sizes };
}
