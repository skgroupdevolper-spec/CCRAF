"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { X, Heart, Bell, Download, Megaphone } from "lucide-react";
import { SocialIcon } from "../Social";

type Ann = { id: number; title: string; message?: string; image?: string; display: string; ctaText?: string; ctaUrl?: string; color?: string };
type Toast = { id: number; title: string; body?: string; link?: string; kind: "donation" | "info" | "announcement"; color?: string };

export default function LiveLayer({ announcements, whatsapp, liveToasts, pwa }: { announcements: Ann[]; whatsapp?: string; liveToasts: boolean; pwa: boolean }) {
  const path = usePathname();
  const [popup, setPopup] = useState<Ann | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [install, setInstall] = useState<any>(null);
  const tid = useRef(0);

  const pushToast = (t: Omit<Toast, "id">) => {
    const id = ++tid.current;
    setToasts((x) => [...x.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 7000);
  };

  // popup + toast announcements (once per visitor per announcement)
  useEffect(() => {
    const seen = JSON.parse(localStorage.getItem("ann_seen") || "[]") as number[];
    const p = announcements.find((a) => a.display === "popup" && !seen.includes(a.id));
    if (p) {
      const t = setTimeout(() => setPopup(p), 2500);
      return () => clearTimeout(t);
    }
  }, [announcements]);
  useEffect(() => {
    const seen = JSON.parse(sessionStorage.getItem("toast_seen") || "[]") as number[];
    announcements.filter((a) => a.display === "toast" && !seen.includes(a.id)).forEach((a, i) =>
      setTimeout(() => pushToast({ title: a.title, body: a.message, link: a.ctaUrl, kind: "announcement", color: a.color }), 4000 + i * 3000));
    sessionStorage.setItem("toast_seen", JSON.stringify(announcements.map((a) => a.id)));
  }, [announcements]);
  const closePopup = () => {
    if (popup) {
      const seen = JSON.parse(localStorage.getItem("ann_seen") || "[]");
      localStorage.setItem("ann_seen", JSON.stringify([...seen, popup.id]));
    }
    setPopup(null);
  };

  // realtime stream (SSE) with polling fallback
  useEffect(() => {
    let es: EventSource | null = null;
    let poll: any;
    let lastId = Number(localStorage.getItem("notif_last") || 0);
    const onNotif = (n: any) => {
      if (n.id && n.id <= lastId) return;
      if (n.id) { lastId = n.id; localStorage.setItem("notif_last", String(n.id)); }
      window.dispatchEvent(new CustomEvent("updates-badge"));
      pushToast({ title: n.title, body: n.body, link: n.link, kind: n.kind === "announcement" ? "announcement" : "info" });
      if (n.announcement?.display === "popup") setPopup(n.announcement);
    };
    const connect = () => {
      es = new EventSource("/api/realtime?channel=public");
      es.addEventListener("donation", (e: MessageEvent) => {
        if (!liveToasts) return;
        const d = JSON.parse(e.data);
        pushToast({ kind: "donation", title: `${d.who} just donated ₹${Number(d.amount).toLocaleString("en-IN")}`, body: `to ${d.cause}`, link: "/donate" });
      });
      es.addEventListener("notification", (e: MessageEvent) => onNotif(JSON.parse(e.data)));
      es.onerror = () => {
        es?.close();
        if (!poll) poll = setInterval(async () => {
          const r = await fetch(`/api/notifications?after=${lastId}`).then((r) => r.json()).catch(() => null);
          r?.rows?.reverse().forEach(onNotif);
        }, 30000);
      };
    };
    // seed lastId on first visit so old notifications don't toast
    if (!lastId) fetch("/api/notifications?limit=1").then((r) => r.json()).then((r) => { lastId = r.rows?.[0]?.id || 0; localStorage.setItem("notif_last", String(lastId)); }).catch(() => {});
    connect();
    return () => { es?.close(); clearInterval(poll); };
  }, [liveToasts]);

  // PWA
  useEffect(() => {
    if (!pwa || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
    const h = (e: any) => { e.preventDefault(); if (!localStorage.getItem("pwa_dismiss")) setInstall(e); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, [pwa]);

  // scroll reveal
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0, rootMargin: "0px 0px 20% 0px" });
    const scan = () => document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
    scan();
    const t = setTimeout(scan, 400);
    // safety net: never leave content hidden
    const safety = setTimeout(() => document.querySelectorAll(".reveal:not(.in)").forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 1.5) el.classList.add("in"); }), 1500);
    const onScroll = () => document.querySelectorAll(".reveal:not(.in)").forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 1.1) el.classList.add("in"); });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); clearTimeout(t); clearTimeout(safety); window.removeEventListener("scroll", onScroll); };
  }, [path]);

  return (
    <>
      {/* toasts */}
      <div className="fixed z-[70] left-3 right-3 bottom-[96px] lg:bottom-6 lg:left-6 lg:right-auto flex flex-col gap-2 pointer-events-none no-print">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto card flex items-start gap-3 p-3.5 pr-9 lg:w-[360px] relative" style={{ animation: "slideUp .45s cubic-bezier(.2,.7,.2,1)" }}>
            <span className="w-10 h-10 shrink-0 rounded-full grid place-items-center text-white" style={{ background: t.kind === "donation" ? "var(--c-accent)" : t.color || "var(--c-primary)" }}>
              {t.kind === "donation" ? <Heart size={18} fill="currentColor" /> : t.kind === "announcement" ? <Megaphone size={18} /> : <Bell size={18} />}
            </span>
            <div className="min-w-0">
              <div className="font-semibold leading-snug text-[15px]">{t.title}</div>
              {t.body && <div className="text-sm text-muted line-clamp-2">{t.body}</div>}
              {t.link && <Link href={t.link} className="text-sm font-semibold text-primary">View →</Link>}
            </div>
            <button className="absolute top-2 right-2 p-1 text-muted" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} aria-label="Dismiss"><X size={15} /></button>
          </div>
        ))}
      </div>

      {/* popup announcement / advertisement */}
      {popup && path !== "/donate" && (
        <div className="fixed inset-0 z-[80] grid place-items-end sm:place-items-center p-0 sm:p-6 bg-black/50 backdrop-blur-sm no-print" onClick={closePopup}>
          <div className="w-full sm:max-w-md bg-surface rounded-t-[28px] sm:rounded-theme overflow-hidden shadow-2xl" style={{ animation: "slideUp .5s cubic-bezier(.2,.7,.2,1)" }} onClick={(e) => e.stopPropagation()}>
            {popup.image ? <img src={popup.image} alt="" className="w-full max-h-72 object-contain bg-black/5" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} /> : <div className="h-3" style={{ background: popup.color || "var(--c-primary)" }} />}
            <div className="p-6">
              <span className="eyebrow">New</span>
              <h3 className="text-2xl mt-2">{popup.title}</h3>
              {popup.message && <p className="text-muted mt-2">{popup.message}</p>}
              <div className="flex gap-3 mt-5">
                {popup.ctaUrl && <Link href={popup.ctaUrl} onClick={closePopup} className="btn btn-primary flex-1" style={{ background: popup.color || undefined }}>{popup.ctaText || "Learn more"}</Link>}
                <button onClick={closePopup} className="btn btn-ghost">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* install as app */}
      {install && (
        <div className="fixed z-[65] top-3 inset-x-3 lg:hidden card p-3 flex items-center gap-3 no-print" style={{ animation: "pop .4s" }}>
          <Download className="text-primary shrink-0" />
          <div className="flex-1 text-sm"><b>Install our app</b><div className="text-muted">Get updates & donate in one tap.</div></div>
          <button className="btn btn-primary !py-2 !px-4 text-sm" onClick={async () => { install.prompt(); await install.userChoice; setInstall(null); }}>Install</button>
          <button onClick={() => { localStorage.setItem("pwa_dismiss", "1"); setInstall(null); }} className="p-1 text-muted" aria-label="Dismiss"><X size={16} /></button>
        </div>
      )}

      {whatsapp && (
        <a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"
          className="fixed z-40 right-3 bottom-[96px] lg:right-4 lg:bottom-6 w-11 h-11 lg:w-[52px] lg:h-[52px] rounded-full grid place-items-center text-white shadow-lg hover:scale-110 transition no-print opacity-90 hover:opacity-100" style={{ background: "#25D366" }}>
          <SocialIcon name="whatsapp" size={22} />
        </a>
      )}
    </>
  );
}
