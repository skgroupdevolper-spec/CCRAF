// Resized images with a PERMANENT cache (DATA_DIR/img-cache), so redeploys never make visitors wait
// for images to be resized again. At most 2 resizes run at once, so the server is never overloaded.
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { UPLOAD_DIR } from "@/lib/storage";

export const runtime = "nodejs";
const WP = path.resolve(/*turbopackIgnore: true*/ process.env.WP_UPLOADS_DIR || "./data/wp-uploads");
const CACHE = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || "./data", "img-cache");
const WIDTHS = new Set([96, 256, 384, 640, 828, 1200, 1920]);
const ALLOWED_REMOTE = /(^|\.)(ccraf\.com|hostingersite\.com)$/i;
const HEADERS = { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" };

let running = 0;
const waiting: (() => void)[] = [];
async function slot<T>(fn: () => Promise<T>): Promise<T> {
  if (running >= 2) await new Promise<void>((r) => waiting.push(r));
  running++;
  try { return await fn(); } finally { running--; waiting.shift()?.(); }
}
const busy = new Map<string, Promise<Buffer>>();

function localPath(u: string): string | null {
  let p = u;
  try { const x = new URL(u, "https://ccraf.com"); if (/^https?:/.test(u) && !/(^|\.)ccraf\.com$/i.test(x.hostname)) return null; p = decodeURIComponent(x.pathname); } catch { return null; }
  const pick = (prefix: string, root: string) => {
    if (!p.startsWith(prefix)) return null;
    const f = path.resolve(root, "." + p.slice(prefix.length - 1));
    return f.startsWith(root + path.sep) ? f : null;
  };
  if (p.startsWith("/uploads/private/")) return null;
  return pick("/wp-content/uploads/", WP) || pick("/uploads/", UPLOAD_DIR) || pick("/", path.join(/*turbopackIgnore: true*/ process.cwd(), "public"));
}

async function source(u: string): Promise<{ buf: Buffer; tag: string } | null> {
  const file = localPath(u);
  if (file) {
    try { const st = await fs.stat(file); return { buf: await fs.readFile(file), tag: `${st.size}-${st.mtimeMs}` }; } catch { /* fall through to remote for ccraf.com URLs */ }
  }
  let url: URL;
  try { url = new URL(u, "https://ccraf.com"); } catch { return null; }
  if (!/^https:$/.test(url.protocol) || !ALLOWED_REMOTE.test(url.hostname)) return null;
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) }).catch(() => null);
  if (!r || !r.ok) return null;
  const buf = Buffer.from(await r.arrayBuffer());
  return buf.length > 25 * 1048576 ? null : { buf, tag: r.headers.get("etag") || String(buf.length) };
}

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const u = sp.get("u") || "";
  const w = Number(sp.get("w") || 828);
  if (!u || !WIDTHS.has(w) || /\.(svg|gif)($|\?)/i.test(u)) return new Response("Bad request", { status: 400 });
  const sameSite = (() => { try { const x = new URL(u, req.url); return x.origin === new URL(req.url).origin || /(^|\.)ccraf\.com$/i.test(x.hostname); } catch { return false; } })();
  if (!sameSite) return new Response("Not found", { status: 404 }); // never forwards to other websites
  const src = await source(u);
  if (!src) return Response.redirect(new URL(u, req.url), 302); // can't resize → original image, never a broken one
  const key = crypto.createHash("sha1").update(`${u}|${w}|${src.tag}`).digest("hex");
  const out = path.join(CACHE, key.slice(0, 2), key + ".webp");
  try { return new Response(new Uint8Array(await fs.readFile(out)), { headers: HEADERS }); } catch {}
  try {
    let job = busy.get(key);
    if (!job) {
      job = slot(async () => {
        const sharp = (await import("sharp")).default;
        return sharp(src.buf, { failOn: "none", limitInputPixels: 120_000_000 }).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 76, effort: 3 }).toBuffer();
      });
      busy.set(key, job);
    }
    const img = await job;
    await fs.mkdir(path.dirname(out), { recursive: true });
    await fs.writeFile(out, img).catch(() => {});
    return new Response(new Uint8Array(img), { headers: HEADERS });
  } catch (e) {
    console.error("[img]", u, e);
    return Response.redirect(new URL(u, req.url), 302); // same-site only (checked above)
  } finally { busy.delete(key); }
}
