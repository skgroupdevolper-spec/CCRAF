"use client";
import { useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { RichEditor } from "@/components/admin/Fields";

export default function Broadcast() {
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState("<p>Dear {{name}},</p><p>Here's what's new at CCRAF…</p>");
  const [test, setTest] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function send(testTo?: string) {
    if (!testTo && !confirm("Send this email to ALL active subscribers?")) return;
    setBusy(true); setMsg("");
    const r = await fetch("/api/admin/broadcast", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject, html, testTo }) });
    const j = await r.json(); setBusy(false);
    setMsg(r.ok ? (testTo ? "Test email sent ✓" : `Sent to ${j.sent} of ${j.total} subscribers${j.failed ? ` (${j.failed} failed)` : ""} ✓`) : j.error);
  }
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl md:text-3xl">Email broadcast / Newsletter</h1>
      <p className="text-sm text-gray-500 mb-5">Send a branded email to every active subscriber. Use {"{{name}}"} to personalise.</p>
      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
        <div><label className="label">Subject</label><input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
        <div><label className="label">Content</label><RichEditor value={html} onChange={setHtml} /></div>
        <div className="flex flex-wrap gap-2 items-center">
          <input className="input !w-64" placeholder="test@email.com" value={test} onChange={(e) => setTest(e.target.value)} />
          <button disabled={busy || !test || !subject} onClick={() => send(test)} className="btn btn-ghost">Send test</button>
          <span className="flex-1" />
          <button disabled={busy || !subject} onClick={() => send()} className="btn btn-primary">{busy ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />} Send to all subscribers</button>
        </div>
        {msg && <p className="text-sm font-medium">{msg}</p>}
      </div>
    </div>
  );
}
