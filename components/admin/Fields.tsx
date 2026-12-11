"use client";
import { useEffect, useRef, useState } from "react";
import { Upload, X, Image as ImageIcon, Bold, Italic, List, ListOrdered, Heading2, Heading3, Link2, Quote, Code, Plus, Trash2, Copy, ChevronUp, ChevronDown, Loader2, Underline } from "lucide-react";
import type { Field } from "@/lib/resources";
import { slugify, cx } from "@/lib/utils";
import { ICON_NAMES } from "../Icon";

export async function uploadFiles(files: FileList | File[]) {
  const fd = new FormData();
  Array.from(files).forEach((f) => fd.append("file", f));
  const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "Upload failed");
  return j.files as { url: string; name: string }[];
}

export function MediaPicker({ onPick, onClose, multiple }: { onPick: (urls: string[]) => void; onClose: () => void; multiple?: boolean }) {
  const [rows, setRows] = useState<any[]>([]);
  const [sel, setSel] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const load = () => fetch("/api/admin/media?limit=200").then((r) => r.json()).then((j) => setRows(j.rows || []));
  useEffect(() => { load(); }, []);
  return (
    <div className="fixed inset-0 z-[100] bg-black/50 grid place-items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b">
          <b>Media library</b>
          <div className="flex gap-2">
            <label className="btn btn-primary !py-2 text-sm cursor-pointer">{busy ? <Loader2 className="animate-spin" size={16} /> : <Upload size={16} />} Upload
              <input type="file" multiple hidden onChange={async (e) => { if (!e.target.files?.length) return; setBusy(true); try { await uploadFiles(e.target.files); await load(); } catch (er: any) { alert(er.message); } setBusy(false); }} />
            </label>
            <button onClick={onClose} className="p-2"><X size={18} /></button>
          </div>
        </div>
        <div className="p-4 overflow-y-auto grid grid-cols-3 sm:grid-cols-5 gap-3">
          {rows.length === 0 && <p className="col-span-full text-sm text-gray-500">No files yet — upload one.</p>}
          {rows.map((m) => (
            <button key={m.id} onClick={() => multiple ? setSel((s) => s.includes(m.url) ? s.filter((x) => x !== m.url) : [...s, m.url]) : onPick([m.url])}
              className={cx("relative aspect-square rounded-xl overflow-hidden border-2 bg-gray-50", sel.includes(m.url) ? "border-[var(--c-primary)]" : "border-transparent")}>
              {String(m.mime).startsWith("image") ? <img src={m.url} alt="" className="w-full h-full object-cover" /> : <span className="text-xs p-2 break-all">{m.name}</span>}
            </button>
          ))}
        </div>
        {multiple && <div className="p-4 border-t flex justify-end"><button className="btn btn-primary" onClick={() => onPick(sel)}>Add {sel.length} selected</button></div>}
      </div>
    </div>
  );
}

function ImageInput({ value, onChange, file }: { value: string; onChange: (v: string) => void; file?: boolean }) {
  const [lib, setLib] = useState(false);
  const [busy, setBusy] = useState(false);
  const isImg = value && !file && !/\.(pdf|docx?)$/i.test(value) && !/youtu/.test(value);
  return (
    <div className="flex gap-3 items-start">
      <div className="w-24 h-24 shrink-0 rounded-xl border bg-gray-50 overflow-hidden grid place-items-center">
        {isImg ? <img src={value} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="text-gray-300" />}
      </div>
      <div className="flex-1 space-y-2">
        <input className="input !py-2 text-sm" value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="https://… or upload" />
        <div className="flex gap-2 flex-wrap">
          <label className="btn btn-ghost !py-1.5 !px-3 text-xs cursor-pointer">{busy ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} Upload
            <input type="file" hidden accept={file ? undefined : "image/*"} onChange={async (e) => { if (!e.target.files?.length) return; setBusy(true); try { const [f] = await uploadFiles(e.target.files); onChange(f.url); } catch (er: any) { alert(er.message); } setBusy(false); }} />
          </label>
          <button type="button" onClick={() => setLib(true)} className="btn btn-ghost !py-1.5 !px-3 text-xs">Library</button>
          {value && <button type="button" onClick={() => onChange("")} className="btn !py-1.5 !px-3 text-xs text-red-600">Remove</button>}
        </div>
      </div>
      {lib && <MediaPicker onClose={() => setLib(false)} onPick={(u) => { onChange(u[0]); setLib(false); }} />}
    </div>
  );
}

function GalleryInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [lib, setLib] = useState(false);
  const v = Array.isArray(value) ? value : [];
  return (
    <div>
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
        {v.map((u, i) => (
          <div key={i} className="relative aspect-square rounded-lg overflow-hidden border group">
            <img src={u} alt="" className="w-full h-full object-cover" />
            <button type="button" onClick={() => onChange(v.filter((_, j) => j !== i))} className="absolute top-1 right-1 bg-white rounded-full p-1 opacity-0 group-hover:opacity-100"><X size={12} /></button>
          </div>
        ))}
        <button type="button" onClick={() => setLib(true)} className="aspect-square rounded-lg border-2 border-dashed grid place-items-center text-gray-400 hover:text-[var(--c-primary)]"><Plus /></button>
      </div>
      {lib && <MediaPicker multiple onClose={() => setLib(false)} onPick={(u) => { onChange([...v, ...u]); setLib(false); }} />}
    </div>
  );
}

function TagsInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [t, setT] = useState("");
  const v = Array.isArray(value) ? value : [];
  const add = () => { const x = t.trim(); if (x && !v.includes(x)) onChange([...v, x]); setT(""); };
  return (
    <div className="input !p-2 flex flex-wrap gap-1.5 items-center">
      {v.map((x, i) => <span key={i} className="px-2.5 py-1 rounded-full bg-[color-mix(in_srgb,var(--c-primary)_12%,white)] text-sm flex items-center gap-1">{x}<button type="button" onClick={() => onChange(v.filter((_, j) => j !== i))}><X size={12} /></button></span>)}
      <input value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } }} onBlur={add} placeholder="Type & press Enter" className="flex-1 min-w-[120px] outline-none px-1 py-1 text-sm" />
    </div>
  );
}

export function RichEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [src, setSrc] = useState(false);
  const [lib, setLib] = useState(false);
  useEffect(() => { if (ref.current && ref.current.innerHTML !== (value || "") && document.activeElement !== ref.current) ref.current.innerHTML = value || ""; }, [value, src]);
  const cmd = (c: string, v?: string) => { document.execCommand(c, false, v); ref.current && onChange(ref.current.innerHTML); ref.current?.focus(); };
  const B = ({ on, children, t }: any) => <button type="button" title={t} onMouseDown={(e) => { e.preventDefault(); on(); }} className="p-1.5 rounded hover:bg-gray-100">{children}</button>;
  return (
    <div className="border rounded-xl overflow-hidden bg-white">
      <div className="flex flex-wrap gap-0.5 p-1.5 border-b bg-gray-50 sticky top-0 z-10">
        <B t="Bold" on={() => cmd("bold")}><Bold size={16} /></B>
        <B t="Italic" on={() => cmd("italic")}><Italic size={16} /></B>
        <B t="Underline" on={() => cmd("underline")}><Underline size={16} /></B>
        <B t="Heading" on={() => cmd("formatBlock", "h2")}><Heading2 size={16} /></B>
        <B t="Sub-heading" on={() => cmd("formatBlock", "h3")}><Heading3 size={16} /></B>
        <B t="Paragraph" on={() => cmd("formatBlock", "p")}><span className="text-xs font-bold px-1">P</span></B>
        <B t="Bullets" on={() => cmd("insertUnorderedList")}><List size={16} /></B>
        <B t="Numbers" on={() => cmd("insertOrderedList")}><ListOrdered size={16} /></B>
        <B t="Quote" on={() => cmd("formatBlock", "blockquote")}><Quote size={16} /></B>
        <B t="Link" on={() => { const u = prompt("Link URL"); if (u) cmd("createLink", u); }}><Link2 size={16} /></B>
        <B t="Image" on={() => setLib(true)}><ImageIcon size={16} /></B>
        <B t="Text colour" on={() => { const c = prompt("Colour (e.g. #f97316)", "#f97316"); if (c) cmd("foreColor", c); }}><span className="text-xs font-bold px-1" style={{ color: "var(--c-primary)" }}>A</span></B>
        <span className="flex-1" />
        <B t="HTML source" on={() => setSrc(!src)}><Code size={16} /></B>
      </div>
      {src ? (
        <textarea className="w-full min-h-[260px] p-3 font-mono text-xs outline-none" value={value || ""} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <div ref={ref} contentEditable suppressContentEditableWarning className="prose-c min-h-[220px] max-h-[520px] overflow-y-auto p-4 outline-none" onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)} />
      )}
      {lib && <MediaPicker onClose={() => setLib(false)} onPick={(u) => { setLib(false); ref.current?.focus(); cmd("insertImage", u[0]); }} />}
    </div>
  );
}

/** Edits an array of objects (slides, cards, links…) with an inferred schema. */
const IMG_KEYS = ["image", "logo", "photo", "icon_image", "bg", "cover", "avatar"];
const LONG_KEYS = ["text", "body", "description", "quote", "summary", "answer"];
export function ObjectList({ value, onChange, template }: { value: any[]; onChange: (v: any[]) => void; template?: Record<string, any> }) {
  const v = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState<number | null>(v.length <= 3 ? -1 : null); // -1 = all open
  const keys = Array.from(new Set([...Object.keys(template || {}), ...v.flatMap((x) => Object.keys(x || {}))])).filter((k) => k !== "children");
  const set = (i: number, k: string, val: any) => onChange(v.map((x, j) => (j === i ? { ...x, [k]: val } : x)));
  const move = (i: number, d: number) => { const n = [...v]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); onChange(n); };
  const isOpen = (i: number) => open === -1 || open === i;
  return (
    <div className="space-y-2.5">
      {v.map((item, i) => {
        const name = item?.title || item?.name || item?.label || item?.year || item?.text || `Item ${i + 1}`;
        const thumb = IMG_KEYS.map((k) => item?.[k]).find(Boolean);
        return (
          <div key={i} className="border border-black/10 rounded-xl bg-white overflow-hidden transition hover:border-[color-mix(in_srgb,var(--c-primary)_40%,transparent)]">
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-50/70">
              <button type="button" onClick={() => setOpen(isOpen(i) && open !== -1 ? null : i)} className="flex-1 min-w-0 flex items-center gap-2 text-left">
                {thumb ? <img src={thumb} alt="" className="w-8 h-8 rounded-lg object-contain bg-white border" /> : <span className="w-8 h-8 rounded-lg bg-gradient-brand text-white grid place-items-center text-xs font-bold">{i + 1}</span>}
                <b className="text-sm truncate">{String(name).replace(/<[^>]+>/g, "").slice(0, 60)}</b>
              </button>
              <button type="button" title="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="p-1 rounded hover:bg-white disabled:opacity-30"><ChevronUp size={15} /></button>
              <button type="button" title="Move down" disabled={i === v.length - 1} onClick={() => move(i, 1)} className="p-1 rounded hover:bg-white disabled:opacity-30"><ChevronDown size={15} /></button>
              <button type="button" title="Duplicate" onClick={() => { const n = [...v]; n.splice(i + 1, 0, { ...item }); onChange(n); }} className="p-1 rounded hover:bg-white"><Copy size={14} /></button>
              <button type="button" title="Remove" onClick={() => onChange(v.filter((_, j) => j !== i))} className="p-1 rounded hover:bg-red-50 text-red-600"><Trash2 size={15} /></button>
            </div>
            {isOpen(i) && (
              <div className="grid sm:grid-cols-2 gap-2.5 p-3 page-enter">
                {keys.map((k) => (
                  <div key={k} className={LONG_KEYS.includes(k) || IMG_KEYS.includes(k) ? "sm:col-span-2" : ""}>
                    <label className="text-xs font-semibold text-gray-500 capitalize">{k.replace(/([A-Z])/g, " $1")}</label>
                    {IMG_KEYS.includes(k) ? <ImageInput value={item[k]} onChange={(x) => set(i, k, x)} />
                      : k === "icon" ? <select className="input !py-2 text-sm" value={item[k] || ""} onChange={(e) => set(i, k, e.target.value)}><option value="">—</option>{ICON_NAMES.map((n) => <option key={n}>{n}</option>)}</select>
                      : k === "color" ? <div className="flex gap-2"><input type="color" value={item[k] || "#f97316"} onChange={(e) => set(i, k, e.target.value)} className="w-11 h-10 rounded-lg border" /><input className="input !py-2 text-sm" value={item[k] ?? ""} onChange={(e) => set(i, k, e.target.value)} /></div>
                      : LONG_KEYS.includes(k) ? <textarea className="input !py-2 text-sm" rows={3} value={item[k] || ""} onChange={(e) => set(i, k, e.target.value)} />
                      : typeof item[k] === "boolean" ? <input type="checkbox" checked={!!item[k]} onChange={(e) => set(i, k, e.target.checked)} className="w-5 h-5 accent-[var(--c-primary)]" />
                      : <input className="input !py-2 text-sm" list={["href", "link", "url"].includes(k) ? "site-links" : undefined} placeholder={["href", "link", "url"].includes(k) ? "/page or https://…" : ""} value={item[k] ?? ""} onChange={(e) => set(i, k, e.target.value)} />}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <datalist id="site-links">{["/", "/about-us", "/our-team", "/focus-areas", "/causes", "/donate", "/events", "/blog", "/media", "/publications", "/careers", "/internship", "/join-now", "/join-as-a-partner", "/get-involved", "/contact", "/updates", "/testimonials", "/certification", "/transparency"].map((l) => <option key={l} value={l} />)}</datalist>
      <button type="button" onClick={() => { onChange([...v, Object.fromEntries(keys.map((k) => [k, typeof (template || v[0] || {})[k] === "boolean" ? false : ""]))]); setOpen(v.length); }} className="btn btn-ghost !py-2 text-sm"><Plus size={15} /> Add item</button>
    </div>
  );
}

function JsonInput({ value, onChange, tpl }: { value: any; onChange: (v: any) => void; tpl?: Record<string, any> }) {
  if (Array.isArray(value) && (value.length === 0 || typeof value[0] === "object")) return <ObjectList value={value} onChange={onChange} template={tpl} />;
  return <JsonText value={value} onChange={onChange} />;
}
function JsonText({ value, onChange }: { value: any; onChange: (v: any) => void }) {
  const [t, setT] = useState(JSON.stringify(value ?? null, null, 2));
  const [err, setErr] = useState(false);
  return <textarea className={cx("input font-mono text-xs min-h-[140px]", err && "!border-red-500")} value={t} onChange={(e) => { setT(e.target.value); try { onChange(JSON.parse(e.target.value)); setErr(false); } catch { setErr(true); } }} />;
}

export function FieldInput({ f, value, onChange, all }: { f: Field; value: any; onChange: (v: any) => void; all?: Record<string, any> }) {
  switch (f.type) {
    case "textarea": return <textarea className="input" rows={4} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "richtext": return <RichEditor value={value ?? ""} onChange={onChange} />;
    case "image": return <ImageInput value={value ?? ""} onChange={onChange} />;
    case "file": return <ImageInput file value={value ?? ""} onChange={onChange} />;
    case "gallery": return <GalleryInput value={value} onChange={onChange} />;
    case "tags": return <TagsInput value={value} onChange={onChange} />;
    case "json": return <JsonInput value={value ?? f.default ?? []} onChange={onChange} tpl={Array.isArray(f.default) && f.default[0] && typeof f.default[0] === "object" ? f.default[0] : undefined} />;
    case "number": return <input type="number" className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />;
    case "boolean":
      return (
        <button type="button" onClick={() => onChange(!(value ?? f.default))} className={cx("relative w-12 h-7 rounded-full transition", (value ?? f.default) ? "bg-[var(--c-primary)]" : "bg-gray-300")}>
          <span className={cx("absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all", (value ?? f.default) ? "left-6" : "left-1")} />
        </button>
      );
    case "select":
      return <select className="input" value={value ?? (f.default as any) ?? ""} onChange={(e) => onChange(e.target.value)}>{!f.required && <option value="">—</option>}{(f.options || []).map((o) => <option key={o} value={o}>{o || "(any)"}</option>)}</select>;
    case "date": return <input type="date" className="input" value={(value || "").slice(0, 10)} onChange={(e) => onChange(e.target.value)} />;
    case "datetime": return <input type="datetime-local" className="input" value={(value || "").slice(0, 16)} onChange={(e) => onChange(e.target.value)} />;
    case "color":
      return (
        <div className="flex gap-2 items-center">
          <input type="color" value={value || "#000000"} onChange={(e) => onChange(e.target.value)} className="w-12 h-11 rounded-lg border cursor-pointer" />
          <input className="input" value={value || ""} onChange={(e) => onChange(e.target.value)} />
        </div>
      );
    case "slug":
      return (
        <div className="flex gap-2">
          <input className="input font-mono text-sm" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
          <button type="button" className="btn btn-ghost !py-2 text-xs" onClick={() => onChange(slugify(all?.[f.from || "title"] || ""))}>Generate</button>
        </div>
      );
    case "password": return <input type="password" className="input" autoComplete="new-password" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
    default: return <input type={f.type === "email" ? "email" : f.type === "url" ? "url" : "text"} readOnly={f.readOnly} className={cx("input", f.readOnly && "bg-gray-50 text-gray-500")} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
}
