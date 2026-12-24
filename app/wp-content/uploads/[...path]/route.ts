import fs from "node:fs/promises";
import path from "node:path";
import { MIME } from "@/lib/storage";

// After the move from WordPress, the old media library (wp-content/uploads) is kept in WP_UPLOADS_DIR,
// so every old image / PDF link (https://ccraf.com/wp-content/uploads/…) keeps working on the new site.
const ROOT = path.resolve(/*turbopackIgnore: true*/ process.env.WP_UPLOADS_DIR || "./data/wp-uploads");

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const file = path.resolve(ROOT, ...parts.map((p) => decodeURIComponent(p)));
  if (!file.startsWith(ROOT + path.sep) || /\.(php|phtml|htaccess|ini|sh|js)$/i.test(file)) return new Response("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(file);
    const ext = path.extname(file).toLowerCase();
    const headers: Record<string, string> = { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "public, max-age=31536000, immutable" };
    if (ext === ".svg") headers["Content-Security-Policy"] = "script-src 'none'";
    if (ext === ".pdf") headers["Content-Disposition"] = "inline";
    return new Response(new Uint8Array(buf), { headers });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
