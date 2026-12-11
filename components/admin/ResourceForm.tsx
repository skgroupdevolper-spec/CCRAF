"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Loader2, Trash2, ExternalLink, CheckCircle2, Receipt, FileDown } from "lucide-react";
import { RESOURCE_MAP } from "@/lib/resources";
import { FieldInput } from "./Fields";
import PageBuilder from "./PageBuilder";
import { cx } from "@/lib/utils";

const SIDE_TYPES = ["boolean", "select", "date", "datetime", "number", "color", "slug", "image"];

export default function ResourceForm({ resource, id }: { resource: string; id: string }) {
  const r = RESOURCE_MAP[resource];
  const router = useRouter();
  const isNew = id === "new";
  const [data, setData] = useState<Record<string, any> | null>(isNew ? Object.fromEntries(r.fields.filter((f) => f.default !== undefined).map((f) => [f.name, f.default])) : null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  useEffect(() => {
    if (!isNew) fetch(`/api/admin/${resource}/${id}`).then((x) => x.json()).then((d) => {
      setData(d);
      if (resource === "messages" && d && !d.isRead) fetch(`/api/admin/messages/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isRead: true }) });
    });
  }, [resource, id, isNew]);

  async function save(extra: Record<string, any> = {}) {
    if (!data) return;
    setSaving(true); setMsg(null);
    const body = { ...data, ...extra };
    const res = await fetch(isNew ? `/api/admin/${resource}` : `/api/admin/${resource}/${id}`, { method: isNew ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = await res.json();
    setSaving(false);
    if (!res.ok) return setMsg({ ok: false, t: j.error || "Save failed" });
    setMsg({ ok: true, t: "Saved ✓ — live on the website now" });
    if (isNew) router.replace(`/admin/r/${resource}/${j.id}`);
    else setData(j);
    setTimeout(() => setMsg(null), 3500);
  }
  async function del() {
    if (!confirm("Delete this item?")) return;
    await fetch(`/api/admin/${resource}/${id}`, { method: "DELETE" });
    router.replace(`/admin/r/${resource}`);
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === "s") { e.preventDefault(); save(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  if (!data) return <div className="p-10 grid place-items-center"><Loader2 className="animate-spin" /></div>;
  const set = (k: string, v: any) => setData((d) => ({ ...d!, [k]: v }));
  const fields = r.fields.filter((f) => !(resource === "pages" && f.name === "sections") && !(resource === "applications" && f.name === "details"));
  const main = fields.filter((f) => !SIDE_TYPES.includes(f.type));
  const side = fields.filter((f) => SIDE_TYPES.includes(f.type));
  const pub = !isNew && r.publicPath ? r.publicPath(data) : null;

  const F = (f: any) => (
    <div key={f.name}>
      <label className="label flex items-center justify-between">{f.label}{f.required && <span className="text-red-500">*</span>}</label>
      <FieldInput f={f} value={data[f.name]} onChange={(v) => set(f.name, v)} all={data} />
      {f.help && <p className="text-xs text-gray-500 mt-1">{f.help}</p>}
    </div>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-5 sticky top-14 z-20 bg-[#f6f5fb]/90 backdrop-blur py-3 -mx-4 px-4 md:-mx-8 md:px-8">
        <Link href={`/admin/r/${resource}`} className="p-2 rounded-full hover:bg-white"><ArrowLeft size={18} /></Link>
        <div className="flex-1 min-w-0"><div className="text-xs text-gray-500">{r.label}</div><h1 className="text-xl md:text-2xl truncate">{isNew ? `New ${r.singular}` : data.title || data.name || data.question || data.label || data.email || `#${id}`}</h1></div>
        {msg && <span className={cx("text-sm font-medium", msg.ok ? "text-green-600" : "text-red-600")}>{msg.t}</span>}
        {pub && <a href={pub} target="_blank" className="btn btn-ghost !py-2 text-sm"><ExternalLink size={15} /> View</a>}
        {resource === "applications" && data?.id && <a href={`/admin/print/${({ volunteer: "volunteers", partner: "partners", internship: "interns", career: "careers" } as any)[data.kind] || "volunteers"}?id=${data.id}&view=profiles`} target="_blank" className="btn btn-ghost !py-2 text-sm"><FileDown size={15} /> Profile PDF</a>}
        {!isNew && <button onClick={del} className="btn !py-2 text-sm text-red-600 bg-red-50"><Trash2 size={15} /></button>}
        <button onClick={() => save()} disabled={saving} className="btn btn-primary !py-2 text-sm">{saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save</button>
      </div>

      {resource === "donations" && !isNew && (
        <div className="bg-white rounded-2xl p-4 mb-5 flex flex-wrap gap-3 items-center shadow-sm">
          <span className="text-sm flex-1">Status: <b className="capitalize">{data.status}</b>{data.receiptNo && <> · Receipt <b>{data.receiptNo}</b></>}</span>
          {data.status !== "paid" && <button onClick={() => save({ status: "paid" })} className="btn btn-secondary !py-2 text-sm"><CheckCircle2 size={15} /> Mark as paid & email receipt</button>}
          {data.token && <a href={`/donate/receipt/${data.token}`} target="_blank" className="btn btn-ghost !py-2 text-sm"><Receipt size={15} /> Receipt</a>}
        </div>
      )}

      {resource === "applications" && data.details && Object.keys(data.details).length > 0 && (
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm mb-5">
          <h2 className="text-lg mb-3">Application answers</h2>
          <table className="w-full text-sm"><tbody>
            {Object.entries(data.details as Record<string, any>).map(([k, v]) => (
              <tr key={k} className="border-b last:border-0 align-top"><td className="py-2 pr-4 text-gray-500 w-1/3">{k}</td>
                <td className="py-2">{String(v).startsWith("/api/admin/file/") ? <a href={String(v)} target="_blank" className="text-[var(--c-primary)] font-semibold underline">Open / download file</a> : Array.isArray(v) ? v.join(", ") : String(v)}</td></tr>
            ))}
          </tbody></table>
        </div>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_320px] gap-5">
        <div className="space-y-5">
          <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm space-y-5">{main.map(F)}</div>
          {resource === "pages" && (
            <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm">
              <h2 className="text-lg mb-1">Page sections</h2>
              <p className="text-sm text-gray-500 mb-4">Add, reorder, hide and edit blocks. Changes go live when you click Save.</p>
              <PageBuilder value={data.sections || []} onChange={(v) => set("sections", v)} />
            </div>
          )}
        </div>
        <div className="space-y-5">
          {side.length > 0 && <div className="bg-white rounded-2xl p-5 shadow-sm space-y-5 lg:sticky lg:top-32">{side.map(F)}</div>}
        </div>
      </div>
    </div>
  );
}
