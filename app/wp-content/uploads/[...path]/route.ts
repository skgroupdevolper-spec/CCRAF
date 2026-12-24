import fs from "node:fs/promises";
import path from "node:path";
import { MIME } from "@/lib/storage";

// After the move from WordPress, the old media library (wp-content/uploads) is kept in WP_UPLOADS_DIR,
// so every old image / PDF link (https://ccraf.com/wp-content/uploads/…) keeps working on the new site.
const ROOT = path.resolve(/*turbopackIgnore: true*/ process.env.WP_UPLOADS_DIR || "./data/wp-uploads");

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const file = path.resolve(ROOT, ...parts.map((p) => decodeURIComponent(p)));
  if (!file.startsWith(ROOT + path.sep) || /\.(php|phtml|htaccess|ini|sh|js)$/i.test(file)) return new Response("Not found", { status: 404 });
  try {
    const stat = await fs.stat(file);
    if (!stat.isFile()) return new Response("Not found", { status: 404 });
    const ext = path.extname(file).toLowerCase();
    const headers: Record<string, string> = { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "public, max-age=31536000, immutable", "Accept-Ranges": "bytes" };
    if (ext === ".svg") headers["Content-Security-Policy"] = "script-src 'none'";
    if (ext === ".pdf") headers["Content-Disposition"] = "inline";
    // Range requests let the PDF cover previews read only the first page instead of the whole file.
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || "");
    if (m && (m[1] || m[2])) {
      let start = m[1] ? Number(m[1]) : Math.max(0, stat.size - Number(m[2]));
      let end = m[1] && m[2] ? Number(m[2]) : stat.size - 1;
      end = Math.min(end, stat.size - 1);
      if (start > end || start >= stat.size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${stat.size}` } });
      const fh = await fs.open(file, "r");
      try {
        const buf = Buffer.alloc(end - start + 1);
        await fh.read(buf, 0, buf.length, start);
        return new Response(new Uint8Array(buf), { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${stat.size}`, "Content-Length": String(buf.length) } });
      } finally { await fh.close(); }
    }
    const buf = await fs.readFile(file);
    return new Response(new Uint8Array(buf), { headers: { ...headers, "Content-Length": String(buf.length) } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
