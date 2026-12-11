"use client";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Plus, Search, Trash2, Pencil, ExternalLink, Download, ChevronLeft, ChevronRight, Check, X, Upload, Loader2, Copy } from "lucide-react";
import { RESOURCE_MAP } from "@/lib/resources";
import { inr, fmtDate, cx } from "@/lib/utils";
import Status from "./Status";
import { uploadFiles } from "./Fields";

export default function ResourceList({ resource }: { resource: string }) {
  const r = RESOURCE_MAP[resource];
  const sp = useSearchParams();
  const router = useRouter();
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState(sp.get("q") || "");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState<number[]>([]);
  const [uploading, setUploading] = useState(false);
  const limit = 25;
  const cols = r.fields.filter((f) => f.list).slice(0, 6);
  const filters = r.fields.filter((f) => f.type === "select" && f.list);

  const load = useCallback(() => {
    setLoading(true);
    const p = new URLSearchParams(sp.toString());
    p.set("page", String(page)); p.set("limit", String(limit));
    if (q) p.set("q", q); else p.delete("q");
    fetch(`/api/admin/${resource}?${p}`).then((x) => x.json()).then((j) => { setRows(j.rows || []); setTotal(j.total || 0); setLoading(false); });
  }, [resource, sp, page, q]);
  useEffect(() => { const t = setTimeout(load, 200); return () => clearTimeout(t); }, [load]);
  useEffect(() => { const on = () => load(); window.addEventListener("admin-live", on); return () => window.removeEventListener("admin-live", on); }, [load]);

  async function del(ids: number[]) {
    if (!confirm(`Delete ${ids.length} item(s)? This cannot be undone.`)) return;
    for (const id of ids) await fetch(`/api/admin/${resource}/${id}`, { method: "DELETE" });
    setSel([]); load();
  }
  async function toggle(row: any, field: string) {
    await fetch(`/api/admin/${resource}/${row.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...row, [field]: !row[field] }) });
    load();
  }
  async function duplicate(row: any) {
    const { id, createdAt, updatedAt, ...rest } = row;
    if (rest.slug) rest.slug = rest.slug + "-copy";
    if (rest.title) rest.title = rest.title + " (copy)";
    if (resource === "pages") rest.published = false;
    const res = await fetch(`/api/admin/${resource}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rest) });
    if (res.ok) load(); else alert((await res.json()).error);
  }
  const setFilter = (k: string, v: string) => { const p = new URLSearchParams(sp.toString()); v ? p.set(k, v) : p.delete(k); router.replace(`?${p}`); setPage(1); };

  const cell = (row: any, f: any) => {
    const v = row[f.name];
    if (f.type === "boolean") return <button onClick={() => toggle(row, f.name)} className={cx("w-6 h-6 rounded-full grid place-items-center", v ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-400")}>{v ? <Check size={13} /> : <X size={13} />}</button>;
    if (f.name === "status") return <Status s={v} />;
    if (f.type === "image") return (
      <label className="relative block w-14 h-14 rounded-xl overflow-hidden border-2 border-dashed border-gray-300 hover:border-[var(--c-primary)] cursor-pointer group" title="Click to upload / change photo">
        {v ? <img src={v} alt="" className="w-full h-full object-cover" /> : <span className="w-full h-full grid place-items-center text-gray-400 text-[10px] text-center leading-tight"><Upload size={16} className="mx-auto" />Photo</span>}
        <span className="absolute inset-0 bg-black/50 text-white text-[10px] grid place-items-center opacity-0 group-hover:opacity-100 transition">Change</span>
        <input type="file" accept="image/*" hidden onChange={async (e) => {
          const file = e.target.files?.[0]; if (!file) return;
          try { const [up] = await uploadFiles([file]); await fetch(`/api/admin/${resource}/${row.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...row, [f.name]: up.url }) }); load(); } catch (er: any) { alert(er.message); }
        }} />
      </label>
    );
    if (f.type === "color") return <span className="inline-flex items-center gap-2"><span className="w-5 h-5 rounded-full border" style={{ background: v }} />{v}</span>;
    if (f.name === "amount" || f.name === "goal" || f.name === "raised") return <b>{inr(v)}</b>;
    if (f.type === "date" || f.type === "datetime") return fmtDate(v);
    if (Array.isArray(v)) return v.length + " items";
    return <span className="line-clamp-2">{String(v ?? "")}</span>;
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div><h1 className="text-2xl md:text-3xl">{r.label}</h1><p className="text-sm text-gray-500">{total} total</p></div>
        <div className="flex gap-2 flex-wrap">
          {r.exportable && <a href={`/api/admin/export/${resource}`} className="btn btn-ghost !py-2 text-sm"><Download size={15} /> Export CSV</a>}
          {resource === "media" ? (
            <label className="btn btn-primary !py-2 text-sm cursor-pointer">{uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} Upload files
              <input type="file" multiple hidden onChange={async (e) => { if (!e.target.files?.length) return; setUploading(true); try { await uploadFiles(e.target.files); } catch (er: any) { alert(er.message); } setUploading(false); load(); }} />
            </label>
          ) : !r.noCreate && <Link href={`/admin/r/${resource}/new`} className="btn btn-primary !py-2 text-sm"><Plus size={15} /> Add {r.singular}</Link>}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm">
        <div className="flex flex-wrap gap-2 p-3 border-b items-center">
          <div className="flex items-center gap-2 flex-1 min-w-[200px] bg-gray-50 rounded-xl px-3"><Search size={16} className="text-gray-400" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={`Search ${r.label.toLowerCase()}…`} className="bg-transparent py-2 outline-none flex-1 text-sm" /></div>
          {filters.map((f) => (
            <select key={f.name} value={sp.get(f.name) || ""} onChange={(e) => setFilter(f.name, e.target.value)} className="input !w-auto !py-2 text-sm">
              <option value="">All {f.label.toLowerCase()}</option>{f.options!.filter(Boolean).map((o) => <option key={o}>{o}</option>)}
            </select>
          ))}
          {sel.length > 0 && <button onClick={() => del(sel)} className="btn !py-2 text-sm bg-red-50 text-red-600"><Trash2 size={15} /> Delete {sel.length}</button>}
        </div>

        {resource === "media" ? (
          <div className="p-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {rows.map((m) => (
              <div key={m.id} className="group relative rounded-xl overflow-hidden border bg-gray-50">
                {String(m.mime).startsWith("image") ? <img src={m.url} alt="" className="w-full aspect-square object-cover" /> : <div className="aspect-square grid place-items-center text-xs p-2 break-all">{m.name}</div>}
                <div className="absolute inset-x-0 bottom-0 p-1.5 flex gap-1 justify-end opacity-0 group-hover:opacity-100 bg-gradient-to-t from-black/60">
                  <button onClick={() => navigator.clipboard.writeText(location.origin + m.url)} className="p-1.5 bg-white rounded-lg" title="Copy URL"><Copy size={13} /></button>
                  <button onClick={() => del([m.id])} className="p-1.5 bg-white rounded-lg text-red-600"><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-3 w-8"><input type="checkbox" checked={rows.length > 0 && sel.length === rows.length} onChange={(e) => setSel(e.target.checked ? rows.map((x) => x.id) : [])} /></th>
                  {cols.map((c) => <th key={c.name} className="p-3 font-semibold">{c.label}</th>)}
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && rows.length === 0 && <tr><td colSpan={cols.length + 2} className="p-8 text-center text-gray-400"><Loader2 className="animate-spin mx-auto" /></td></tr>}
                {!loading && rows.length === 0 && <tr><td colSpan={cols.length + 2} className="p-10 text-center text-gray-400">Nothing here yet.</td></tr>}
                {rows.map((row) => (
                  <tr key={row.id} className="border-t hover:bg-gray-50/70">
                    <td className="p-3"><input type="checkbox" checked={sel.includes(row.id)} onChange={(e) => setSel((s) => e.target.checked ? [...s, row.id] : s.filter((x) => x !== row.id))} /></td>
                    {cols.map((c, i) => <td key={c.name} className="p-3 max-w-[280px]">{i === 0 ? <Link href={`/admin/r/${resource}/${row.id}`} className="font-semibold hover:text-[var(--c-primary)]">{cell(row, c)}</Link> : cell(row, c)}</td>)}
                    <td className="p-3">
                      <div className="flex justify-end gap-1">
                        {r.publicPath && <a href={r.publicPath(row)} target="_blank" className="p-2 rounded-lg hover:bg-gray-100" title="View"><ExternalLink size={15} /></a>}
                        {["pages", "posts", "campaigns", "events", "announcements"].includes(resource) && <button onClick={() => duplicate(row)} className="p-2 rounded-lg hover:bg-gray-100" title="Duplicate"><Copy size={15} /></button>}
                        <Link href={`/admin/r/${resource}/${row.id}`} className="p-2 rounded-lg hover:bg-gray-100" title="Edit"><Pencil size={15} /></Link>
                        <button onClick={() => del([row.id])} className="p-2 rounded-lg hover:bg-red-50 text-red-600" title="Delete"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {total > limit && (
          <div className="flex justify-between items-center p-3 border-t text-sm">
            <span className="text-gray-500">Page {page} of {Math.ceil(total / limit)}</span>
            <div className="flex gap-1">
              <button disabled={page === 1} onClick={() => setPage(page - 1)} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronLeft size={16} /></button>
              <button disabled={page * limit >= total} onClick={() => setPage(page + 1)} className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
