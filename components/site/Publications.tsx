"use client";
// Publications library: filter by type, search, read the PDF right on the page, or download.
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Search, FileText, Download, Eye, X, ExternalLink, BadgeCheck, Newspaper, BookOpen } from "lucide-react";
import Img from "../Img";
import PdfCover from "./PdfCover";
import { cx } from "@/lib/utils";

type Row = { id: number; title: string; kind: string; summary?: string; cover?: string; fileUrl?: string; date?: string };
const ICON: Record<string, any> = { Newsletter: Newspaper, Certificate: BadgeCheck, "Best Practices": BookOpen };
const fmt = (d?: string) => (d ? new Date(d).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "");

export default function Publications({ rows, showFilters = true }: { rows: Row[]; showFilters?: boolean }) {
  const kinds = useMemo(() => [...new Set(rows.map((r) => r.kind).filter(Boolean))], [rows]);
  const [kind, setKind] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Row | null>(null);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", k);
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = o; };
  }, [open]);
  const list = rows.filter((r) => (!kind || r.kind === kind) && (!q || `${r.title} ${r.summary} ${r.kind}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="text-ink">
      {showFilters && (rows.length > 3 || kinds.length > 1) && (
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between mb-8">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {[["", "All", rows.length], ...kinds.map((k) => [k, k, rows.filter((r) => r.kind === k).length])].map(([v, l, n]) => (
              <button key={String(v)} onClick={() => setKind(String(v))} className={cx("btn !py-2 text-sm whitespace-nowrap", kind === v ? "btn-primary" : "btn-ghost")}>
                {l} <span className={cx("text-xs rounded-full px-1.5", kind === v ? "bg-white/25" : "bg-black/5")}>{n}</span>
              </button>
            ))}
          </div>
          <label className="relative md:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search publications…" className="w-full rounded-full border border-black/10 bg-white pl-9 pr-4 py-2.5 text-sm outline-none focus:border-primary" />
          </label>
        </div>
      )}

      {list.length === 0 ? (
        rows.length === 0 ? (
          <div className="card max-w-xl mx-auto p-8 md:p-10 text-center">
            <span className="mx-auto w-16 h-16 rounded-2xl bg-gradient-brand text-white grid place-items-center"><BookOpen size={30} /></span>
            <h3 className="mt-4 text-xl">Documents coming soon</h3>
            <p className="text-muted mt-2">We&apos;re preparing these documents. Subscribe to our newsletter to get them as soon as they&apos;re published.</p>
            <a href="/newsletter" className="btn btn-primary mt-5">Get updates</a>
          </div>
        ) : <p className="text-center text-muted py-16">No publications match your search.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((r) => {
            const I = ICON[r.kind] || FileText;
            const isPdf = /\.pdf($|\?)/i.test(r.fileUrl || "");
            return (
              <article key={r.id} className="card overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-xl transition">
                <button type="button" onClick={() => r.fileUrl && setOpen(r)} className="relative block text-left group" aria-label={`Open ${r.title}`}>
                  {(() => {
                    const photo = r.cover ? <Img src={r.cover} alt={r.title} sizes="(max-width: 640px) 100vw, 33vw" className="w-full h-full object-contain" /> : (
                      <span className="w-[62%] aspect-[3/4] bg-white rounded-lg shadow-lg border border-black/5 p-4 flex flex-col items-center justify-center gap-2 text-secondary">
                        <I size={34} /><b className="font-head text-ink text-sm text-center leading-tight">{r.title}</b><span className="text-[10px] uppercase tracking-wider text-muted">{isPdf ? "PDF" : r.kind}</span>
                      </span>
                    );
                    return (
                      <div className="aspect-[4/5] p-5 grid place-items-center overflow-hidden bg-[linear-gradient(135deg,color-mix(in_srgb,var(--c-primary)_9%,#fff),color-mix(in_srgb,var(--c-highlight)_9%,#fff))]">
                        {/* A PDF always shows its own first page as the cover */}
                        {isPdf ? <PdfCover src={r.fileUrl!} alt={r.title} fallback={photo} className="group-hover:scale-[1.03] transition duration-500" /> : photo}
                      </div>
                    );
                  })()}
                  {r.fileUrl && <span className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition grid place-items-center"><span className="opacity-0 group-hover:opacity-100 transition btn btn-primary !py-2 text-sm"><Eye size={16} /> Read now</span></span>}
                </button>
                <div className="p-5 flex flex-col flex-1">
                  <span className="flex items-center justify-between text-xs"><span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-secondary"><I size={14} />{r.kind}</span><span className="text-muted font-semibold">{fmt(r.date)}</span></span>
                  {r.kind !== "Newsletter" && <h3 className="mt-2 text-lg">{r.title}</h3>}
                  {r.kind !== "Newsletter" && r.summary && <p className="text-muted text-[15px] mt-1.5 flex-1">{r.summary}</p>}
                  {r.fileUrl ? (
                    <div className="flex gap-2 mt-auto pt-4">
                      <button onClick={() => setOpen(r)} className="btn btn-ghost flex-1 !py-2.5 text-sm"><Eye size={16} />Read</button>
                      <a href={r.fileUrl} download target="_blank" rel="noreferrer" className="btn btn-primary flex-1 !py-2.5 text-sm"><Download size={16} />Download</a>
                    </div>
                  ) : <span className="text-sm text-muted mt-4">Coming soon</span>}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {open && typeof document !== "undefined" && createPortal(
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[300] bg-black/80 flex flex-col p-2 md:p-6 page-enter" onClick={() => setOpen(null)}>
          <div className="bg-white rounded-2xl overflow-hidden flex flex-col flex-1 max-w-5xl w-full mx-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-4 py-3 border-b">
              <FileText size={18} className="text-secondary shrink-0" />
              <b className="flex-1 truncate font-head">{open.title}</b>
              <a href={open.fileUrl} target="_blank" rel="noreferrer" className="btn btn-ghost !py-1.5 text-sm hidden sm:inline-flex"><ExternalLink size={15} />New tab</a>
              <a href={open.fileUrl} download className="btn btn-primary !py-1.5 text-sm"><Download size={15} /><span className="hidden sm:inline">Download</span></a>
              <button onClick={() => setOpen(null)} className="w-9 h-9 rounded-full hover:bg-black/5 grid place-items-center" aria-label="Close"><X size={18} /></button>
            </div>
            {/\.(png|jpe?g|webp)($|\?)/i.test(open.fileUrl || "")
              ? <div className="flex-1 min-h-0 grid place-items-center bg-gray-50 p-4"><Img src={open.fileUrl} alt={open.title} className="max-w-full max-h-full object-contain" /></div>
              : <iframe src={`${open.fileUrl}#view=FitH`} title={open.title} className="flex-1 w-full bg-gray-100" />}
          </div>
        </div>, document.body
      )}
    </div>
  );
}
