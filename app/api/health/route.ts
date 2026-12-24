// Health check for uptime monitors: https://ccraf.com/api/health → {"ok":true,...}
import { sql } from "@/lib/db";
import { latestBackup } from "@/lib/backup";
export const dynamic = "force-dynamic";
export async function GET() {
  const t = Date.now();
  try {
    await sql("SELECT 1");
    return Response.json({ ok: true, db: "ok", dbMs: Date.now() - t, uptimeMin: Math.round(process.uptime() / 60), lastBackup: await latestBackup() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false, db: "error" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
