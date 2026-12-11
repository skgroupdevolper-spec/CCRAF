import { getSession } from "@/lib/auth";
import { sql } from "@/lib/db";

// Full data backup (admin only): every table as JSON. Passwords and payment secrets are never included.
export async function GET() {
  const s = await getSession();
  if (!s || s.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });
  const tables = (await sql(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`)).map((r: any) => String(r.name));
  const out: Record<string, any> = { exportedAt: new Date().toISOString(), site: "CCRAF" };
  for (const t of tables) {
    let rows = await sql(`SELECT * FROM "${t}"`);
    if (t === "users") rows = rows.map(({ passwordHash, ...r }: any) => r);
    if (t === "settings") rows = rows.map((r: any) => (r.key === "site" ? { ...r, value: String(r.value || "").replace(/"(keySecret|webhookSecret|pass|accessToken)":"[^"]*"/g, '"$1":"***"') } : r));
    out[t] = rows;
  }
  return new Response(JSON.stringify(out, null, 1), { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="ccraf-backup-${new Date().toISOString().slice(0, 10)}.json"` } });
}
