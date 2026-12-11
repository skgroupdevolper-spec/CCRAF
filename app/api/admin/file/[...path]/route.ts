import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR, MIME } from "@/lib/storage";
import { getSession } from "@/lib/auth";

// Private applicant files (CVs, ID cards) — only logged-in admins can open them.
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!(await getSession())) return new Response("Unauthorized", { status: 401 });
  const base = path.join(UPLOAD_DIR, "private");
  const file = path.resolve(base, ...(await params).path);
  if (!file.startsWith(base + path.sep)) return new Response("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(file);
    return new Response(new Uint8Array(buf), { headers: { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "Content-Disposition": `inline; filename="${path.basename(file)}"` } });
  } catch { return new Response("Not found", { status: 404 }); }
}
