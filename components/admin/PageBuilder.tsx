"use client";
import { useState } from "react";
import { ChevronUp, ChevronDown, Trash2, Plus, Eye, EyeOff, Copy, Settings2, X } from "lucide-react";
import { SECTIONS, SECTION_MAP, COMMON_STYLE } from "@/lib/sections";
import { FieldInput } from "./Fields";
import Icon from "../Icon";
import { cx } from "@/lib/utils";

type Sec = { type: string; props: Record<string, any> };

export default function PageBuilder({ value, onChange }: { value: Sec[]; onChange: (v: Sec[]) => void }) {
  const list = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState<number | null>(null);
  const [adding, setAdding] = useState<number | null>(null);
  const [find, setFind] = useState("");

  const update = (i: number, props: Record<string, any>) => onChange(list.map((s, j) => (j === i ? { ...s, props } : s)));
  const move = (i: number, d: number) => { const n = [...list]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); onChange(n); setOpen(null); };
  const insert = (at: number, type: string) => {
    const def = SECTION_MAP[type];
    const props = Object.fromEntries(def.fields.filter((f) => f.default !== undefined).map((f) => [f.name, f.default]));
    const n = [...list]; n.splice(at, 0, { type, props: { title: def.label, ...props } }); onChange(n); setAdding(null); setOpen(at);
  };

  const AddBtn = ({ at }: { at: number }) => (
    <div className="flex justify-center my-1.5"><button type="button" onClick={() => setAdding(at)} className="text-xs px-3 py-1 rounded-full border border-dashed text-gray-500 hover:text-[var(--c-primary)] hover:border-[var(--c-primary)] flex items-center gap-1"><Plus size={12} /> Add section here</button></div>
  );

  return (
    <div>
      <AddBtn at={0} />
      {list.map((s, i) => {
        const def = SECTION_MAP[s.type];
        const hidden = !!s.props?.hidden;
        return (
          <div key={i}>
            <div className={cx("border rounded-2xl overflow-hidden transition", open === i ? "border-[var(--c-primary)] shadow-md" : "", hidden && "opacity-60")}>
              <div className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 bg-gray-50/80">
                <span className="w-9 h-9 rounded-xl bg-gradient-brand text-white grid place-items-center shrink-0"><Icon name={def?.icon} size={17} /></span>
                <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex-1 text-left min-w-0">
                  <b className="block text-sm">{def?.label || s.type}</b>
                  <span className="text-xs text-gray-500 truncate block">{s.props?.title || s.props?.eyebrow || def?.description}</span>
                </button>
                <div className="flex items-center gap-0.5 flex-wrap justify-end">
                  <button type="button" title="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="p-1.5 rounded hover:bg-white disabled:opacity-30"><ChevronUp size={16} /></button>
                  <button type="button" title="Move down" disabled={i === list.length - 1} onClick={() => move(i, 1)} className="p-1.5 rounded hover:bg-white disabled:opacity-30"><ChevronDown size={16} /></button>
                  <button type="button" title={hidden ? "Show" : "Hide"} onClick={() => update(i, { ...s.props, hidden: !hidden })} className="p-1.5 rounded hover:bg-white">{hidden ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                  <button type="button" title="Duplicate" onClick={() => { const n = [...list]; n.splice(i + 1, 0, JSON.parse(JSON.stringify(s))); onChange(n); }} className="p-1.5 rounded hover:bg-white"><Copy size={16} /></button>
                  <button type="button" title="Edit" onClick={() => setOpen(open === i ? null : i)} className="p-1.5 rounded hover:bg-white"><Settings2 size={16} /></button>
                  <button type="button" title="Delete" onClick={() => { if (confirm("Remove this section?")) onChange(list.filter((_, j) => j !== i)); }} className="p-1.5 rounded hover:bg-red-50 text-red-600"><Trash2 size={16} /></button>
                </div>
              </div>
              {open === i && def && (
                <div className="p-4 space-y-4 border-t">
                  {def.dynamic && <p className="text-xs p-2.5 rounded-lg bg-blue-50 text-blue-700">This block pulls its items automatically from the matching menu in the sidebar (e.g. Causes, Team, Impact Numbers).</p>}
                  {def.fields.map((f) => (
                    <div key={f.name}>
                      <label className="label">{f.label}</label>
                      <FieldInput f={f} value={s.props?.[f.name]} onChange={(v) => update(i, { ...s.props, [f.name]: v })} all={s.props} />
                    </div>
                  ))}
                  <details className="rounded-xl bg-gray-50 p-3">
                    <summary className="text-sm font-semibold cursor-pointer">Style & layout</summary>
                    <div className="grid sm:grid-cols-2 gap-3 mt-3">
                      {COMMON_STYLE.map((f) => (
                        <div key={f.name}><label className="label">{f.label}</label><FieldInput f={f} value={s.props?.[f.name]} onChange={(v) => update(i, { ...s.props, [f.name]: v })} /></div>
                      ))}
                    </div>
                  </details>
                </div>
              )}
            </div>
            <AddBtn at={i + 1} />
          </div>
        );
      })}

      {adding !== null && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm grid place-items-center p-4" onClick={() => { setAdding(null); setFind(""); }}>
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto page-enter shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 p-4 border-b sticky top-0 bg-white z-10"><b className="shrink-0">Add a section</b><input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search blocks…" className="input !py-2 text-sm flex-1" /><button onClick={() => setAdding(null)} aria-label="Close"><X size={18} /></button></div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 p-4">
              {SECTIONS.filter((d) => !find || `${d.label} ${d.description}`.toLowerCase().includes(find.toLowerCase())).map((d) => (
                <button key={d.type} type="button" onClick={() => insert(adding, d.type)} className="text-left p-4 rounded-xl border hover:border-[var(--c-primary)] hover:shadow-md hover:-translate-y-0.5 transition">
                  <span className="w-9 h-9 rounded-xl bg-gradient-brand text-white grid place-items-center"><Icon name={d.icon} size={17} /></span>
                  <b className="block mt-2 text-sm">{d.label}</b><span className="text-xs text-gray-500">{d.description}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
