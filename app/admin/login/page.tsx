"use client";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Loader2 } from "lucide-react";
import PasswordInput from "@/components/admin/PasswordInput";

function Form() {
  const router = useRouter();
  const sp = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const j = await r.json();
    if (!r.ok) { setErr(j.error); setBusy(false); return; }
    const next = sp.get("next");
    router.replace(next && next.startsWith("/admin") ? next : "/admin");
    router.refresh();
  }
  return (
    <form onSubmit={submit} className="card p-8 w-full max-w-sm relative">
      <span className="w-14 h-14 rounded-2xl bg-gradient-brand text-white grid place-items-center mx-auto"><Lock /></span>
      <h1 className="text-2xl text-center mt-4">Admin login</h1>
      <p className="text-center text-muted text-sm mb-6">Manage your website, donations & more</p>
      <label className="label">Email</label>
      <input className="input mb-4" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
      <label className="label">Password</label>
      <div className="mb-4"><PasswordInput value={password} onChange={setPassword} autoComplete="current-password" required /></div>
      {err && <p className="text-red-600 text-sm mb-3">{err}</p>}
      <button disabled={busy} className="btn btn-primary w-full">{busy && <Loader2 className="animate-spin" size={16} />} Sign in</button>
    </form>
  );
}
export default function Login() {
  return (
    <div className="min-h-screen grid place-items-center p-4 relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-30 blur-3xl blob" style={{ background: "var(--c-primary)" }} />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full opacity-25 blur-3xl blob" style={{ background: "var(--c-highlight)" }} />
      <Suspense><Form /></Suspense>
    </div>
  );
}
