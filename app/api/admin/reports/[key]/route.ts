import { getSession } from "@/lib/auth";
import { runReport, paramsFrom, fmtCell, causeOptions } from "@/lib/reports";

export async function GET(req: Request, { params }: { params: Promise<{ key: string }> }) {
  if (!(await getSession())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { key } = await params;
  const url = new URL(req.url);
  const r = await runReport(key, paramsFrom(url.searchParams));
  if (!r) return Response.json({ error: "Unknown report" }, { status: 404 });
  if (url.searchParams.get("format") === "csv") {
    const cell = (v: string) => { let s = v ?? ""; if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const csv = [
      cell(`${r.title} — ${r.period}`), "",
      ...r.summary.map((x) => [cell(x.label), cell(fmtCell(x.value, x.fmt))].join(",")), "",
      r.columns.map((c) => cell(c.label)).join(","),
      ...r.rows.map((row) => r.columns.map((c) => cell(fmtCell(row[c.key], c.fmt))).join(",")),
    ].join("\n");
    return new Response("﻿" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="ccraf-${key}-${new Date().toISOString().slice(0, 10)}.csv"` } });
  }
  return Response.json({ ...r, causes: key === "donations" ? await causeOptions() : undefined });
}
