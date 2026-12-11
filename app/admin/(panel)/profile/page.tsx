"use client";
import { useState } from "react";
export default function Profile() {
  const [f, setF] = useState({ name: "", current: "", password: "" });
  const [msg, setMsg] = useState("");
  async function save() {
    const r = await fetch("/api/admin/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json();
    setMsg(r.ok ? "Saved ✓" : j.error);
  }
  return (
    <div className="max-w-lg">
      <h1 className="text-2xl md:text-3xl mb-5">My profile</h1>
      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
        <div><label className="label">Display name</label><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Leave blank to keep" /></div>
        <div><label className="label">Current password</label><input type="password" className="input" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></div>
        <div><label className="label">New password (min 8 chars)</label><input type="password" className="input" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></div>
        <button onClick={save} className="btn btn-primary">Save</button>
        {msg && <p className="text-sm">{msg}</p>}
      </div>
    </div>
  );
}
