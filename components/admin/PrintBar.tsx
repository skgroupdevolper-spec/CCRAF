"use client";
import { useEffect } from "react";
import { ArrowLeft, Printer } from "lucide-react";

/** Toolbar on the PDF page. Opens the print dialog automatically → choose "Save as PDF". */
export default function PrintBar({ back }: { back: string }) {
  useEffect(() => {
    let fired = false;
    const go = () => { if (fired) return; fired = true; setTimeout(() => window.print(), 500); };
    const imgs = [...document.images].filter((i) => !i.complete);
    if (!imgs.length) { go(); return; }
    let n = imgs.length; const done = () => { if (--n <= 0) go(); };
    imgs.forEach((i) => { i.addEventListener("load", done); i.addEventListener("error", done); });
    const t = setTimeout(go, 4000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="noprint" style={{ position: "sticky", top: 0, zIndex: 10, background: "#1d1530", color: "#fff", padding: "10px 16px", display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <a href={back} style={{ display: "inline-flex", gap: 6, alignItems: "center", color: "#fff", fontSize: 14 }}><ArrowLeft size={16} /> Back</a>
      <span style={{ flex: 1, fontSize: 13, opacity: 0.85 }}>In the print window choose <b>“Save as PDF”</b> as the destination, then click Save.</span>
      <button onClick={() => window.print()} style={{ display: "inline-flex", gap: 6, alignItems: "center", background: "var(--c-primary)", color: "#fff", border: 0, borderRadius: 999, padding: "8px 18px", fontWeight: 700, cursor: "pointer" }}><Printer size={16} /> Save as PDF</button>
    </div>
  );
}
