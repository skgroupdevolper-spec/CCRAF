"use client";
import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

type Kind = "contact" | "volunteer" | "partner" | "internship" | "career";

export default function SmartForm({ kind, position, compact }: { kind: Kind; position?: string; compact?: boolean }) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("loading");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const url = kind === "contact" ? "/api/contact" : "/api/apply";
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, kind }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) setState("done");
    else { setState("error"); setErr(j.error || "Please try again"); }
  }
  if (state === "done")
    return (
      <div className="text-center py-10 page-enter">
        <CheckCircle2 size={56} className="mx-auto text-secondary" />
        <h3 className="text-2xl mt-3">Thank you!</h3>
        <p className="text-muted mt-1">We have received your {kind === "contact" ? "message" : "application"} and will get back to you soon.</p>
      </div>
    );
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div><label className="label">Full name *</label><input name="name" required className="input" /></div>
      <div><label className="label">Email *</label><input name="email" type="email" required className="input" /></div>
      <div><label className="label">Phone</label><input name="phone" type="tel" pattern="[0-9+\s-]{7,15}" className="input" /></div>
      {kind === "contact" ? (
        <div><label className="label">Subject</label><input name="subject" className="input" /></div>
      ) : (
        <div><label className="label">{kind === "partner" ? "Organisation" : "College / organisation"}</label><input name="organization" className="input" /></div>
      )}
      {(kind === "career" || kind === "internship") && (
        <>
          <div><label className="label">Position</label><input name="position" defaultValue={position} className="input" /></div>
          <div><label className="label">Resume / LinkedIn link</label><input name="resumeUrl" type="url" placeholder="https://" className="input" /></div>
        </>
      )}
      <div className="sm:col-span-2">
        <label className="label">{kind === "contact" ? "Message *" : kind === "partner" ? "How would you like to partner?" : "Why do you want to join us?"}</label>
        <textarea name="message" rows={compact ? 3 : 5} required={kind === "contact"} className="input" />
      </div>
      {state === "error" && <p className="sm:col-span-2 text-red-600 text-sm">{err}</p>}
      <div className="sm:col-span-2">
        <button disabled={state === "loading"} className="btn btn-primary w-full sm:w-auto"><Send size={16} /> {state === "loading" ? "Sending…" : kind === "contact" ? "Send message" : "Submit application"}</button>
      </div>
    </form>
  );
}
