import { getSession } from "@/lib/auth";
import { all } from "@/lib/db";
import { canAccess } from "@/lib/admin-hooks";
import { RESOURCE_MAP } from "@/lib/resources";

export async function GET(_: Request, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  if (!canAccess(await getSession(), resource) || resource === "users") return new Response("Forbidden", { status: 403 });
  const rows = await all(resource, undefined, undefined, 5000);
  const cols = ["id", ...RESOURCE_MAP[resource].fields.filter((f) => f.type !== "password" && f.name !== "token").map((f) => f.name), "createdAt"];
  const cell = (v: any) => {
    let s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // prevent CSV formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
  return new Response("﻿" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${resource}-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
