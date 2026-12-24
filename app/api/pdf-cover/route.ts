// First page of a PDF as a JPEG cover. Rendered once on the server, then served from a disk cache,
// so publication / newsletter cards load a small image instead of downloading the whole PDF.
// Only PDFs stored on this site are allowed (old WordPress media or admin uploads).
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { UPLOAD_DIR } from "@/lib/storage";

export const runtime = "nodejs";
const WP = path.resolve(/*turbopackIgnore: true*/ process.env.WP_UPLOADS_DIR || "./data/wp-uploads");
const CACHE = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || "./data", "pdf-covers");
const WIDTH = 720;
const busy = new Map<string, Promise<Buffer>>();

function localFile(f: string): string | null {
  let p = f.trim();
  try { const u = new URL(p, "https://ccraf.com"); if (!/(^|\.)ccraf\.com$/i.test(u.hostname) && u.hostname !== "localhost") return null; p = decodeURIComponent(u.pathname); } catch { return null; }
  if (!/\.pdf$/i.test(p)) return null;
  const pick = (prefix: string, root: string) => {
    if (!p.startsWith(prefix)) return null;
    const file = path.resolve(root, "." + p.slice(prefix.length - 1));
    return file.startsWith(root + path.sep) ? file : null;
  };
  return pick("/wp-content/uploads/", WP) || (p.startsWith("/uploads/private/") ? null : pick("/uploads/", UPLOAD_DIR));
}

async function render(file: string): Promise<Buffer> {
  const { createCanvas } = await import("@napi-rs/canvas");
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  // load the worker in-process (and make sure the build includes it)
  const g = globalThis as unknown as { pdfjsWorker?: unknown };
  if (!g.pdfjsWorker) g.pdfjsWorker = await import("pdfjs-dist/legacy/build/pdf.worker.mjs");
  const data = new Uint8Array(await fs.readFile(file));
  const assets = path.join(/*turbopackIgnore: true*/ process.cwd(), "node_modules/pdfjs-dist");
  const doc = await pdfjs.getDocument({ data, isEvalSupported: false, useSystemFonts: true, disableFontFace: true, verbosity: 0,
    standardFontDataUrl: assets + "/standard_fonts/", cMapUrl: assets + "/cmaps/", cMapPacked: true }).promise;
  try {
    const page = await doc.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: Math.min(3, WIDTH / base.width) });
    const canvas = createCanvas(Math.round(vp.width), Math.round(vp.height));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await page.render({ canvasContext: ctx as any, canvas: canvas as any, viewport: vp }).promise;
    return canvas.toBuffer("image/jpeg", 84);
  } finally { await doc.destroy(); }
}

export async function GET(req: Request) {
  const f = new URL(req.url).searchParams.get("f") || "";
  const file = localFile(f);
  if (!file) return new Response("Not found", { status: 404 });
  let stat;
  try { stat = await fs.stat(file); } catch { return new Response("Not found", { status: 404 }); }
  const key = crypto.createHash("sha1").update(`${file}|${stat.size}|${stat.mtimeMs}|${WIDTH}`).digest("hex");
  const out = path.join(CACHE, key + ".jpg");
  const headers = { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=2592000, stale-while-revalidate=86400" };
  try { return new Response(new Uint8Array(await fs.readFile(out)), { headers }); } catch {}
  try {
    let job = busy.get(key);
    if (!job) { job = render(file); busy.set(key, job); }
    const jpg = await job;
    await fs.mkdir(CACHE, { recursive: true });
    await fs.writeFile(out, jpg).catch(() => {});
    return new Response(new Uint8Array(jpg), { headers });
  } catch (e) {
    console.error("pdf-cover", file, e);
    return new Response("Cannot render", { status: 500 });
  } finally { busy.delete(key); }
}
