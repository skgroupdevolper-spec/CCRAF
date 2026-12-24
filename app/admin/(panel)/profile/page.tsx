"use client";
import { useEffect, useState } from "react";
import { ShieldCheck, Copy, Check, KeyRound } from "lucide-react";
import PasswordInput from "@/components/admin/PasswordInput";

export default function Profile() {
  const [f, setF] = useState({ name: "", current: "", password: "" });
  const [msg, setMsg] = useState("");
  const [ap, setAp] = useState<{ path: string; locked: boolean } | null>(null);
  const [slug, setSlug] = useState("");
  const [apMsg, setApMsg] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => { fetch("/api/admin/admin-path").then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) { setAp(j); setSlug(j.path); } }); }, []);
  const strength = (p: string) => [p.length >= 10, /[A-Z]/.test(p) && /[a-z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;

  async function save() {
    const r = await fetch("/api/admin/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json();
    setMsg(r.ok ? "Saved ✓" : j.error);
    if (r.ok) setF({ ...f, current: "", password: "" });
  }
  async function saveSlug() {
    const r = await fetch("/api/admin/admin-path", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ path: slug }) });
    const j = await r.json();
    if (r.ok) { setAp({ path: j.path, locked: false }); setApMsg("Saved ✓ — bookmark the new address. The old one stops working."); } else setApMsg(j.error);
  }
  const url = typeof window !== "undefined" && ap ? `${location.origin}/${ap.path}` : "";
  const s = strength(f.password);

  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="text-2xl md:text-3xl">My profile & security</h1>
      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
        <b className="flex items-center gap-2"><KeyRound size={17} className="text-[var(--c-primary)]" /> Name & password</b>
        <div><label className="label">Display name</label><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Leave blank to keep" /></div>
        <div><label className="label">Current password</label><PasswordInput value={f.current} onChange={(v) => setF({ ...f, current: v })} autoComplete="current-password" /></div>
        <div>
          <label className="label">New password (min 8 characters)</label>
          <PasswordInput value={f.password} onChange={(v) => setF({ ...f, password: v })} />
          {f.password && (
            <div className="mt-2">
              <div className="flex gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i < s ? ["#ef4444", "#f59e0b", "#84cc16", "#16a34a"][s - 1] : "#eee" }} />)}</div>
              <p className="text-xs text-gray-500 mt-1">{["Too weak", "Weak", "Okay", "Good", "Strong"][s]} — use 10+ characters with upper & lower case, a number and a symbol.</p>
            </div>
          )}
        </div>
        <button onClick={save} className="btn btn-primary">Save</button>
        {msg && <p className="text-sm">{msg}</p>}
      </div>

      {ap && (
        <div className="bg-white rounded-2xl p-6 shadow-sm space-y-3">
          <b className="flex items-center gap-2"><ShieldCheck size={17} className="text-green-600" /> Private admin login address</b>
          <p className="text-sm text-gray-500">The login page is hidden: <code>/admin</code> shows “page not found” to anyone who isn’t signed in. Sign in only at this address — bookmark it and share it only with your team.</p>
          <div className="flex items-center gap-2 rounded-xl bg-gray-50 border px-3 py-2.5">
            <code className="flex-1 text-sm break-all">{url}</code>
            <button onClick={() => { navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="btn btn-ghost !py-1.5 !px-3 text-sm">{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "Copied" : "Copy"}</button>
          </div>
          {ap.locked ? <p className="text-xs text-gray-500">This address is set on the server (ADMIN_PATH) and can’t be changed here.</p> : (
            <div className="flex flex-wrap gap-2 items-end">
              <label className="flex-1 min-w-[220px]"><span className="label">Change address</span>
                <div className="flex items-center input !p-0 overflow-hidden"><span className="px-3 text-sm text-gray-400 border-r py-2.5 bg-gray-50">/</span><input className="flex-1 px-3 py-2.5 outline-none text-sm" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} /></div>
              </label>
              <button onClick={saveSlug} disabled={slug === ap.path} className="btn btn-primary !py-2.5 disabled:opacity-40">Save address</button>
            </div>
          )}
          {apMsg && <p className="text-sm">{apMsg}</p>}
        </div>
      )}
    </div>
  );
}
