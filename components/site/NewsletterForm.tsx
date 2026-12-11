"use client";
import { useState } from "react";
import { Send, Check } from "lucide-react";

export default function NewsletterForm({ dark }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const r = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setState("done"); setMsg(j.message || "Subscribed!"); setEmail(""); }
    else { setState("error"); setMsg(j.error || "Something went wrong"); }
  }
  return (
    <form onSubmit={submit} className="w-full md:w-auto">
      <div className={`flex items-center gap-2 p-1.5 rounded-full ${dark ? "bg-white/15 backdrop-blur" : "bg-white shadow-lg"} md:min-w-[420px]`}>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address"
          className={`flex-1 min-w-0 bg-transparent px-4 py-2.5 outline-none ${dark ? "text-white placeholder:text-white/70" : ""}`} />
        <button disabled={state === "loading"} className={`btn ${dark ? "btn-white" : "btn-primary"} !py-2.5`}>
          {state === "done" ? <Check size={16} /> : <Send size={16} />} {state === "loading" ? "…" : "Subscribe"}
        </button>
      </div>
      {msg && <p className={`text-sm mt-2 px-3 ${state === "error" ? "text-red-200" : ""}`}>{msg}</p>}
    </form>
  );
}
