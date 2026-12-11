"use client";
import { useState } from "react";
import { CheckCircle2, Send, Upload, Loader2 } from "lucide-react";
import { FORMS, type FF } from "@/lib/forms";
import { cx } from "@/lib/utils";

type Kind = "contact" | "volunteer" | "partner" | "internship" | "career";

function ContactForm() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("loading");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) setState("done"); else { setState("error"); setErr(j.error || "Please try again"); }
  }
  if (state === "done") return <Done text="We have received your message and will get back to you soon." />;
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div><label className="label">Name *</label><input name="name" required className="input" /></div>
      <div><label className="label">Email *</label><input name="email" type="email" required className="input" /></div>
      <div><label className="label">Phone Number</label><input name="phone" type="tel" className="input" /></div>
      <div><label className="label">Subject</label><input name="subject" className="input" /></div>
      <div className="sm:col-span-2"><label className="label">Message *</label><textarea name="message" rows={5} required className="input" /></div>
      {state === "error" && <p className="sm:col-span-2 text-red-600 text-sm">{err}</p>}
      <div className="sm:col-span-2"><button disabled={state === "loading"} className="btn btn-primary"><Send size={16} /> {state === "loading" ? "Sending…" : "Send"}</button></div>
    </form>
  );
}

function Done({ text }: { text: string }) {
  return (
    <div className="text-center py-10 page-enter">
      <CheckCircle2 size={56} className="mx-auto text-secondary" />
      <h3 className="text-2xl mt-3">Thank you!</h3>
      <p className="text-muted mt-1">{text}</p>
    </div>
  );
}

function Field({ f }: { f: FF }) {
  const [words, setWords] = useState(0);
  const [file, setFile] = useState("");
  const req = f.required ? " *" : "";
  switch (f.type) {
    case "textarea":
      return (
        <div>
          <label className="label">{f.label}{req}</label>
          <textarea name={f.name} rows={f.words ? 6 : 3} required={f.required} placeholder={f.placeholder} className="input" onChange={(e) => setWords(e.target.value.trim().split(/\s+/).filter(Boolean).length)} />
          {f.words && <div className={cx("text-xs mt-1 text-right", words > f.words ? "text-red-600" : "text-muted")}>Words: {words}/{f.words}</div>}
        </div>
      );
    case "select":
      return (
        <div><label className="label">{f.label}{req}</label>
          <select name={f.name} required={f.required} className="input" defaultValue=""><option value="" disabled>Select…</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
        </div>
      );
    case "radio":
      return (
        <fieldset><legend className="label">{f.label}{req}</legend>
          <div className="flex flex-wrap gap-2">
            {f.options!.map((o, i) => (
              <label key={o} className="cursor-pointer">
                <input type="radio" name={f.name} value={o} required={f.required && i === 0} className="peer sr-only" />
                <span className="inline-block px-3.5 py-2 rounded-full border-2 border-black/10 text-sm peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white transition">{o}</span>
              </label>
            ))}
          </div>
        </fieldset>
      );
    case "checkboxes":
      return (
        <fieldset data-required={f.required ? f.name : undefined}><legend className="label">{f.label}{req}</legend>
          <div className="grid sm:grid-cols-2 gap-2">
            {f.options!.map((o) => (
              <label key={o} className="flex items-start gap-2.5 p-2.5 rounded-xl border border-black/10 cursor-pointer has-[:checked]:border-primary has-[:checked]:bg-primary/5 text-[15px]">
                <input type="checkbox" name={f.name} value={o} className="mt-1 w-4 h-4 accent-[var(--c-primary)]" />{o}
              </label>
            ))}
          </div>
        </fieldset>
      );
    case "file":
      return (
        <div><span className="label">{f.label}{req}</span>
          <label className="flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-black/15 cursor-pointer hover:border-primary transition">
            <span className="w-10 h-10 rounded-lg bg-primary/10 text-primary grid place-items-center shrink-0"><Upload size={18} /></span>
            <span className="text-sm text-muted truncate">{file || (f.accept ? "Choose an image (JPG / PNG, max 5 MB)" : "Choose PDF / DOC / image (max 5 MB)")}</span>
            <input type="file" name={f.name} required={f.required} accept={f.accept || ".pdf,.doc,.docx,.png,.jpg,.jpeg"} className="sr-only" onChange={(e) => setFile(e.target.files?.[0]?.name || "")} />
          </label>
        </div>
      );
    case "agree":
      return (
        <label className="flex items-start gap-3 text-[15px] cursor-pointer">
          <input type="checkbox" name={f.name} value="yes" required className="mt-1 w-4 h-4 accent-[var(--c-primary)]" />
          <span>{f.label}{req}</span>
        </label>
      );
    default:
      return <div><label className="label">{f.label}{req}</label><input name={f.name} type={f.type} required={f.required} placeholder={f.placeholder} className="input" /></div>;
  }
}

export default function SmartForm({ kind, position }: { kind: Kind; position?: string; compact?: boolean }) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  if (kind === "contact") return <ContactForm />;
  const def = FORMS[kind];
  if (!def) return null;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    for (const fs of Array.from(form.querySelectorAll<HTMLFieldSetElement>("fieldset[data-required]"))) {
      if (!fs.querySelector("input:checked")) { setState("error"); setErr("Please select at least one option for: " + (fs.querySelector("legend")?.textContent || "")); return; }
    }
    for (const inp of Array.from(form.querySelectorAll<HTMLInputElement>("input[type=file]")))
      if (inp.files?.[0] && inp.files[0].size > 5 * 1024 * 1024) { setState("error"); setErr(`${inp.files[0].name} is larger than 5 MB`); return; }
    setState("loading");
    const fd = new FormData(form);
    fd.set("kind", kind);
    const r = await fetch("/api/apply", { method: "POST", body: fd });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setState("done"); window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" }); }
    else { setState("error"); setErr(j.error || "Please try again"); }
  }
  if (state === "done") return <Done text="We have received your application. Our team will review it and contact you soon." />;

  return (
    <form onSubmit={submit} className="space-y-8">
      {def.intro && <p className="text-muted">{def.intro}</p>}
      {position && <input type="hidden" name="position" value={position} />}
      {def.sections.map((s) => (
        <section key={s.title}>
          <h3 className="text-lg mb-4 pb-2 border-b border-black/10 flex items-center gap-2"><span className="w-1.5 h-5 rounded bg-gradient-brand" />{s.title}</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {s.fields.map((f) => <div key={f.name} className={f.half ? "" : "sm:col-span-2"}><Field f={f} /></div>)}
          </div>
        </section>
      ))}
      {state === "error" && <p className="text-red-600 text-sm">{err}</p>}
      <button disabled={state === "loading"} className="btn btn-primary !px-8 !py-3.5">{state === "loading" ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} {def.submit}</button>
    </form>
  );
}
