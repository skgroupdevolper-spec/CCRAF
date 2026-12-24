import "server-only";
// After each start (every deploy starts with an empty image cache) the server visits its own pages and
// prepares every resized image one at a time, so real visitors never wait for a first-time resize.
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

import fs from "node:fs/promises";
import path from "node:path";
const MARK = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || "./data", ".warmup");

export async function warmUp() {
  // several server copies may start together — only one warms up, at most every 6 hours per build
  const build = process.env.NEXT_DEPLOYMENT_ID || (await fs.readFile(path.join(process.cwd(), ".next", "BUILD_ID"), "utf8").catch(() => "dev")).trim();
  try { const [b, t] = (await fs.readFile(MARK, "utf8")).split("|"); if (b === build && Date.now() - Number(t) < 6 * 3600e3) return; } catch {}
  await fs.writeFile(MARK, `${build}|${Date.now()}`).catch(() => {});
  // Prefer the server's own port; on hosts where that isn't reachable, go through the public address
  // (which also fills the hosting provider's cache).
  const candidates = [process.env.PORT ? `http://127.0.0.1:${process.env.PORT}` : "", (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "")].filter(Boolean);
  let base = "";
  for (const c of candidates) {
    try { const r = await fetch(c + "/sitemap.xml", { signal: AbortSignal.timeout(8000) }); if (r.ok && (await r.text()).includes("<loc>")) { base = c; break; } } catch {}
  }
  if (!base) { console.log("[warmup] skipped: site not reachable yet"); return; }
  const get = (u: string, ms = 60000) => fetch(base + u, { signal: AbortSignal.timeout(ms), headers: { "x-warmup": "1", "Accept": "image/webp,text/html,*/*" } });
  let pages: string[] = ["/"];
  try {
    const xml = await (await get("/sitemap.xml")).text();
    pages = [...new Set(["/", ...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)])];
  } catch {}
  const images = new Set<string>();
  for (const p of pages) {
    try {
      const html = await (await get(p, 30000)).text();
      for (const m of html.matchAll(/\/_next\/image\?url=[^"'\s,]+?&amp;w=\d+&amp;q=\d+/g)) images.add(m[0].replace(/&amp;/g, "&"));
      for (const m of html.matchAll(/\/api\/img\?u=[^"'\s,]+?&amp;w=\d+/g)) images.add(m[0].replace(/&amp;/g, "&"));
      for (const m of html.matchAll(/\/api\/pdf-cover\?f=[^"'\s]+/g)) images.add(m[0].replace(/&amp;/g, "&"));
    } catch {}
    await sleep(200);
  }
  let done = 0;
  for (const u of images) {
    try { const r = await get(u); await r.arrayBuffer(); done++; } catch {}
    await sleep(150); // gentle: never competes with real visitors
  }
  console.log(`[warmup] ${pages.length} pages, ${done}/${images.size} images ready via ${base.startsWith("http://127") ? "local" : "public"} address`);
}
