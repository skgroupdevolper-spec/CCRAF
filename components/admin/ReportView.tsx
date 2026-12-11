"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileDown, FileSpreadsheet, Loader2, Search, ArrowUpDown, UserSquare2, CalendarRange } from "lucide-react";
import { cx } from "@/lib/utils";

type Col = { key: string; label: string; fmt?: "inr" | "date" | "bool" | "pct" | "num"; wide?: boolean };
type R = { title: string; period: string; summary: { label: string; value: any; fmt?: string }[]; charts: { title: string; fmt?: string; rows: { label: string; value: number }[] }[]; columns: Col[]; rows: any[]; causes?: string[] };

export function fmt(v: any, f?: string) {
  if (v == null || v === "") return "";
  if (f === "inr") return "₹" + Number(v).toLocaleString("en-IN");
  if (f === "num") return Number(v).toLocaleString("en-IN");
  if (f === "pct") return Math.round(Number(v) * 100) + "%";
  if (f === "bool") return v && v !== "0" ? "Yes" : "No";
  if (f === "date") { const s = String(v).slice(0, 10); const d = new Date(s + "T00:00:00"); return isNaN(+d) ? s : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }
  return String(v);
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function presets() {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth();
  const fy = m >= 3 ? y : y - 1; // Indian financial year: 1 Apr – 31 Mar
  return [
    { l: "All time", f: "", t: "" },
    { l: "This month", f: iso(new Date(y, m, 1)), t: iso(n) },
    { l: "Last month", f: iso(new Date(y, m - 1, 1)), t: iso(new Date(y, m, 0)) },
    { l: "Last 3 months", f: iso(new Date(y, m - 2, 1)), t: iso(n) },
    { l: `FY ${fy}-${String(fy + 1).slice(2)}`, f: `${fy}-04-01`, t: `${fy + 1}-03-31` },
    { l: `FY ${fy - 1}-${String(fy).slice(2)}`, f: `${fy - 1}-04-01`, t: `${fy}-03-31` },
    { l: `Year ${y}`, f: `${y}-01-01`, t: `${y}-12-31` },
  ];
}

export default function ReportView({ rkey, title, description, filters, statusOptions, hasCards }: { rkey: string; title: string; description: string; filters: string[]; statusOptions: string[]; hasCards: boolean }) {
  const [p, setP] = useState<Record<string, string>>({ from: "", to: "", status: "", method: "", cause: "", approved: "" });
  const [r, setR] = useState<R | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ k: string; d: 1 | -1 } | null>(null);
  const [page, setPage] = useState(1);
  const qs = useMemo(() => new URLSearchParams(Object.entries(p).filter(([, v]) => v)).toString(), [p]);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/reports/${rkey}?${qs}`).then((x) => x.json()).then((j) => { setR(j); setLoading(false); setPage(1); });
  }, [rkey, qs]);

  const rows = useMemo(() => {
    if (!r) return [];
    let x = r.rows;
    if (q) { const s = q.toLowerCase(); x = x.filter((row) => r.columns.some((c) => String(row[c.key] ?? "").toLowerCase().includes(s))); }
    if (sort) { const c = r.columns.find((c) => c.key === sort.k); x = [...x].sort((a, b) => { const av = a[sort.k], bv = b[sort.k]; const n = c?.fmt && ["inr", "num", "pct"].includes(c.fmt); return (n ? Number(av || 0) - Number(bv || 0) : String(av ?? "").localeCompare(String(bv ?? ""))) * sort.d; }); }
    return x;
  }, [r, q, sort]);
  const PER = 50, pages = Math.max(1, Math.ceil(rows.length / PER));
  const set = (k: string, v: string) => setP((x) => ({ ...x, [k]: v }));
  const activePreset = presets().find((x) => x.f === p.from && x.t === p.to)?.l;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start gap-3">
        <Link href="/admin/reports" className="p-2 rounded-xl hover:bg-black/5 mt-1" aria-label="Back to reports"><ArrowLeft size={18} /></Link>
        <div className="flex-1 min-w-[220px]"><h1 className="text-2xl md:text-3xl">{title}</h1><p className="text-sm text-gray-500 max-w-2xl">{description}</p></div>
        <div className="flex flex-wrap gap-2">
          <a href={`/admin/print/${rkey}?${qs}`} target="_blank" className="btn btn-primary !py-2 text-sm"><FileDown size={15} /> Download PDF</a>
          {hasCards && <a href={`/admin/print/${rkey}?${qs}${qs ? "&" : ""}view=profiles`} target="_blank" className="btn btn-ghost !py-2 text-sm"><UserSquare2 size={15} /> PDF with full profiles</a>}
          <a href={`/api/admin/reports/${rkey}?${qs}${qs ? "&" : ""}format=csv`} className="btn btn-ghost !py-2 text-sm"><FileSpreadsheet size={15} /> Excel / CSV</a>
        </div>
      </div>

      {/* filters */}
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <CalendarRange size={16} className="text-gray-400 shrink-0" />
          {presets().map((x) => <button key={x.l} onClick={() => setP((o) => ({ ...o, from: x.f, to: x.t }))} className={cx("btn !py-1.5 !px-3 text-xs whitespace-nowrap", activePreset === x.l ? "btn-primary" : "btn-ghost")}>{x.l}</button>)}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          <label className="text-xs font-semibold text-gray-500">From<input type="date" className="input !py-2 text-sm mt-1" value={p.from} onChange={(e) => set("from", e.target.value)} /></label>
          <label className="text-xs font-semibold text-gray-500">To<input type="date" className="input !py-2 text-sm mt-1" value={p.to} onChange={(e) => set("to", e.target.value)} /></label>
          {filters.includes("status") && <label className="text-xs font-semibold text-gray-500">Status<select className="input !py-2 text-sm mt-1" value={p.status} onChange={(e) => set("status", e.target.value)}><option value="">All</option>{statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>}
          {filters.includes("method") && <label className="text-xs font-semibold text-gray-500">Payment method<select className="input !py-2 text-sm mt-1" value={p.method} onChange={(e) => set("method", e.target.value)}><option value="">All</option>{["razorpay", "upi", "bank", "cash", "cheque", "demo"].map((s) => <option key={s} value={s}>{s.toUpperCase()}</option>)}</select></label>}
          {filters.includes("cause") && <label className="text-xs font-semibold text-gray-500">Cause<select className="input !py-2 text-sm mt-1" value={p.cause} onChange={(e) => set("cause", e.target.value)}><option value="">All causes</option>{(r?.causes || []).map((s) => <option key={s}>{s}</option>)}</select></label>}
          {filters.includes("approved") && <label className="text-xs font-semibold text-gray-500">On website<select className="input !py-2 text-sm mt-1" value={p.approved} onChange={(e) => set("approved", e.target.value)}><option value="">All</option><option value="yes">Approved</option><option value="no">Not approved</option></select></label>}
        </div>
      </div>

      {loading || !r ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 rounded-2xl a-skel" />)}</div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {r.summary.map((s, i) => (
              <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm relative overflow-hidden">
                <span className="absolute inset-x-0 top-0 h-1" style={{ background: ["var(--c-primary)", "var(--c-accent)", "var(--c-highlight)", "var(--c-secondary)"][i % 4] }} />
                <div className="text-xs text-gray-500">{s.label}</div>
                <div className="text-xl md:text-2xl font-head font-extrabold mt-1">{fmt(s.value, s.fmt)}</div>
              </div>
            ))}
          </div>
          <div className="text-xs text-gray-500 -mt-2">Period: <b>{r.period}</b> · {r.rows.length.toLocaleString("en-IN")} records</div>

          {r.charts.some((c) => c.rows.length) && (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {r.charts.filter((c) => c.rows.length).map((c) => {
                const max = Math.max(1, ...c.rows.map((x) => x.value));
                return (
                  <div key={c.title} className="bg-white rounded-2xl p-5 shadow-sm">
                    <b className="text-sm">{c.title}</b>
                    <div className="mt-4 space-y-2.5">
                      {c.rows.slice(0, 10).map((x, i) => (
                        <div key={x.label + i}>
                          <div className="flex justify-between gap-2 text-xs"><span className="truncate">{x.label}</span><b className="shrink-0">{fmt(x.value, c.fmt)}</b></div>
                          <div className="h-2 rounded-full bg-gray-100 mt-1 overflow-hidden"><div className="h-full rounded-full bg-gradient-brand transition-all duration-700" style={{ width: `${(x.value / max) * 100}%` }} /></div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 p-4 border-b border-black/5">
              <b className="flex-1">Records</b>
              <label className="relative w-full sm:w-64"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search in this report…" className="input !py-2 !pl-9 text-sm" /></label>
            </div>
            {rows.length === 0 ? <p className="p-10 text-center text-sm text-gray-500">No records for this period / filter.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50/80"><tr>{r.columns.map((c) => (
                    <th key={c.key} className={cx("text-left px-3 py-2.5 whitespace-nowrap", ["inr", "num", "pct"].includes(c.fmt || "") && "text-right")}>
                      <button onClick={() => setSort((s) => ({ k: c.key, d: s?.k === c.key ? (s.d === 1 ? -1 : 1) : -1 }))} className="inline-flex items-center gap-1 hover:text-[var(--c-primary)]">{c.label}<ArrowUpDown size={11} className={sort?.k === c.key ? "text-[var(--c-primary)]" : "opacity-40"} /></button>
                    </th>))}</tr></thead>
                  <tbody>
                    {rows.slice((page - 1) * PER, page * PER).map((row, i) => (
                      <tr key={i} className="border-t border-black/5">
                        {r.columns.map((c) => <td key={c.key} className={cx("px-3 py-2 align-top", c.wide ? "min-w-[180px]" : "whitespace-nowrap", ["inr", "num", "pct"].includes(c.fmt || "") && "text-right font-medium")}>{c.key === "status" ? <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 capitalize">{row[c.key]}</span> : fmt(row[c.key], c.fmt)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {pages > 1 && (
              <div className="flex items-center justify-between p-3 border-t border-black/5 text-sm">
                <span className="text-gray-500">Page {page} of {pages}</span>
                <span className="flex gap-2"><button disabled={page === 1} onClick={() => setPage(page - 1)} className="btn btn-ghost !py-1.5 text-sm disabled:opacity-40">Previous</button><button disabled={page === pages} onClick={() => setPage(page + 1)} className="btn btn-ghost !py-1.5 text-sm disabled:opacity-40">Next</button></span>
              </div>
            )}
          </div>
          {loading && <Loader2 className="animate-spin" />}
        </>
      )}
    </div>
  );
}
