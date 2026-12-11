"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, LogOut, Menu, X, ExternalLink, Settings, Palette, Navigation, PanelBottom, CreditCard, Mail, Send, LayoutDashboard, UserCircle, Sparkles, Search, CornerDownLeft, Volume2, VolumeX, FileBarChart } from "lucide-react";
import Icon from "../Icon";
import { RESOURCES } from "@/lib/resources";
import { cx, timeAgo } from "@/lib/utils";

const SETTINGS_TABS = [
  { k: "general", l: "General & Contact", I: Settings },
  { k: "theme", l: "Colours, Fonts & Design", I: Palette },
  { k: "menu", l: "Header & Menus", I: Navigation },
  { k: "footer", l: "Footer", I: PanelBottom },
  { k: "payments", l: "Payments", I: CreditCard },
  { k: "email", l: "Email / SMTP", I: Mail },
  { k: "features", l: "Instagram, Features & SEO", I: Sparkles },
];

type N = { id: number; title: string; body?: string; link?: string; createdAt?: string; isRead?: boolean | number };

export default function AdminShell({ user, siteName, logo, children }: { user: { name: string; role: string; email: string }; siteName: string; logo?: string; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [side, setSide] = useState(false);
  const [bell, setBell] = useState(false);
  const [notes, setNotes] = useState<N[]>([]);
  const [toast, setToast] = useState<N | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const unread = notes.filter((n) => !n.isRead).length;

  useEffect(() => { setSide(false); }, [path]);
  // ---- real-time alerts: chime + ringing bell + desktop notification + tab badge ----
  const [muted, setMuted] = useState(false);
  const [ring, setRing] = useState(false);
  const mutedRef = useRef(false);
  useEffect(() => { try { const m = localStorage.getItem("ccraf-admin-muted") === "1"; setMuted(m); mutedRef.current = m; } catch {} }, []);
  const toggleMute = () => { const m = !muted; setMuted(m); mutedRef.current = m; try { localStorage.setItem("ccraf-admin-muted", m ? "1" : "0"); } catch {} if (!m) chime(); };
  function chime() {
    try {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      audio.current ||= new AC();
      const ctx = audio.current!; if (ctx.state === "suspended") ctx.resume();
      const now = ctx.currentTime;
      [[880, 0], [1318.5, 0.13], [1760, 0.26]].forEach(([f, t]) => {   // soft three-note "ding"
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0, now + t); g.gain.linearRampToValueAtTime(0.12, now + t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.55);
        o.connect(g); g.connect(ctx.destination); o.start(now + t); o.stop(now + t + 0.6);
      });
    } catch {}
  }
  // browsers only allow sound after the first click — unlock audio + ask for desktop notifications then
  useEffect(() => {
    const unlock = () => {
      try { const AC = window.AudioContext || (window as any).webkitAudioContext; audio.current ||= new AC(); audio.current!.resume(); } catch {}
      try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch {}
      window.removeEventListener("pointerdown", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = unread ? `(${unread}) ${base}` : base;
  }, [unread, path]);
  useEffect(() => {
    fetch("/api/admin/notifications?audience=admin&limit=20").then((r) => r.json()).then((j) => setNotes(j.rows || []));
    const es = new EventSource("/api/realtime?channel=admin");
    es.addEventListener("notification", (e: MessageEvent) => {
      const n = JSON.parse(e.data);
      setNotes((x) => [n, ...x].slice(0, 30));
      setToast(n); setRing(true);
      setTimeout(() => setRing(false), 1600);
      setTimeout(() => setToast(null), 7000);
      if (!mutedRef.current) chime();
      try {
        if ("Notification" in window && Notification.permission === "granted" && document.visibilityState !== "visible") {
          const dn = new Notification(n.title, { body: n.body || "", icon: logo || "/icons/icon-192.png", tag: String(n.id) });
          dn.onclick = () => { window.focus(); if (n.link) router.push(n.link); dn.close(); };
        }
      } catch {}
      window.dispatchEvent(new CustomEvent("admin-live", { detail: n }));
    });
    return () => es.close();
  }, []);

  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/admin/login"); }
  async function markRead() { await fetch("/api/admin/mark-read", { method: "POST" }); setNotes((x) => x.map((n) => ({ ...n, isRead: true }))); }

  const groups = ["Content", "Fundraising", "People", "Engagement", "System"] as const;
  const Item = ({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string; active: boolean }) => (
    <Link href={href} className={cx("a-nav", active && "on")}><span className="a-ico">{icon}</span><span className="truncate">{label}</span></Link>
  );

  // quick-jump palette (Ctrl/⌘ + K)
  const [cmd, setCmd] = useState(false);
  const [cq, setCq] = useState("");
  const [ci, setCi] = useState(0);
  const targets = [
    { l: "Dashboard", h: "/admin", g: "Go to" }, { l: "Reports & PDF downloads", h: "/admin/reports", g: "Go to" },
    { l: "Volunteer report (PDF)", h: "/admin/reports/volunteers", g: "Reports" }, { l: "Partner report (PDF)", h: "/admin/reports/partners", g: "Reports" }, { l: "Donations report (PDF)", h: "/admin/reports/donations", g: "Reports" }, { l: "80G register (PDF)", h: "/admin/reports/tax80g", g: "Reports" },
    ...RESOURCES.filter((r) => user.role === "admin" || r.key !== "users").flatMap((r) => [{ l: r.label, h: `/admin/r/${r.key}`, g: r.group }, { l: `New ${r.label.replace(/s$/, "").toLowerCase()}`, h: `/admin/r/${r.key}/new`, g: "Create" }]),
    ...(user.role === "admin" ? SETTINGS_TABS.map((t) => ({ l: t.l, h: `/admin/settings/${t.k}`, g: "Settings" })) : []),
    { l: "Email broadcast", h: "/admin/broadcast", g: "Engagement" }, { l: "My profile & password", h: "/admin/profile", g: "Account" },
  ];
  const hits = targets.filter((t) => !cq || `${t.l} ${t.g}`.toLowerCase().includes(cq.toLowerCase())).slice(0, 9);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmd((x) => !x); setCq(""); setCi(0); } if (e.key === "Escape") setCmd(false); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);
  const goHit = (h: string) => { setCmd(false); router.push(h); };

  return (
    <div className="admin-ui min-h-screen text-[15px]" style={{ fontSize: 15 }}>
      <aside className={cx("a-side fixed inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-300 lg:translate-x-0", side ? "translate-x-0 shadow-2xl" : "-translate-x-full")}>
        <div className="h-1 bg-gradient-brand" />
        <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-black/5">
          {logo && <span className="rounded-xl bg-gradient-brand p-1.5 shadow-sm"><img src={logo} alt="" className="h-8 w-auto max-w-[64px] object-contain" /></span>}
          <div className="flex-1 min-w-0"><b className="font-head block truncate">{siteName}</b><div className="text-[11px] text-gray-500">Admin dashboard</div></div>
          <button className="lg:hidden p-1" onClick={() => setSide(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <button onClick={() => { setCmd(true); setCq(""); setCi(0); }} className="mx-3 mt-3 flex items-center gap-2 px-3 py-2 rounded-xl border border-black/10 text-sm text-gray-500 hover:border-[var(--c-primary)] hover:text-[var(--c-primary)] transition">
          <Search size={15} /> <span className="flex-1 text-left">Search or jump…</span><kbd className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100">Ctrl K</kbd>
        </button>
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4 no-scrollbar">
          <div className="space-y-0.5">
            <Item href="/admin" icon={<LayoutDashboard size={16} />} label="Dashboard" active={path === "/admin"} />
            <Item href="/admin/reports" icon={<FileBarChart size={16} />} label="Reports & PDF" active={path.startsWith("/admin/reports")} />
          </div>
          {groups.map((g) => (
            <div key={g}>
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">{g}</div>
              <div className="space-y-0.5">
                {RESOURCES.filter((r) => r.group === g && (user.role === "admin" || r.key !== "users")).map((r) => (
                  <Item key={r.key} href={`/admin/r/${r.key}`} icon={<Icon name={r.icon} size={16} />} label={r.label} active={path.startsWith(`/admin/r/${r.key}`)} />
                ))}
                {g === "Engagement" && <Item href="/admin/broadcast" icon={<Send size={16} />} label="Email broadcast" active={path === "/admin/broadcast"} />}
              </div>
            </div>
          ))}
          {user.role === "admin" && (
            <div>
              <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Settings</div>
              <div className="space-y-0.5">{SETTINGS_TABS.map(({ k, l, I }) => <Item key={k} href={`/admin/settings/${k}`} icon={<I size={16} />} label={l} active={path === `/admin/settings/${k}`} />)}</div>
            </div>
          )}
        </nav>
        <a href="/" target="_blank" className="m-3 flex items-center gap-2 justify-center rounded-xl py-2.5 text-sm font-semibold text-white bg-gradient-brand shadow hover:shadow-lg transition"><ExternalLink size={15} /> View live website</a>
      </aside>
      {side && <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] lg:hidden" onClick={() => setSide(false)} />}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-md border-b border-black/5 flex items-center gap-2 px-4 h-14">
          <button className="lg:hidden p-2 rounded-xl hover:bg-black/5" onClick={() => setSide(true)} aria-label="Open menu"><Menu size={20} /></button>
          <button onClick={() => { setCmd(true); setCq(""); setCi(0); }} className="lg:hidden p-2 rounded-xl hover:bg-black/5" aria-label="Search"><Search size={19} /></button>
          <div className="flex-1" />
          <a href="/" target="_blank" className="btn btn-ghost !py-1.5 !px-3 text-sm hidden sm:inline-flex"><ExternalLink size={15} /> View site</a>
          <div className="relative">
            <button onClick={toggleMute} className="p-2 rounded-full hover:bg-black/5 transition text-gray-500" title={muted ? "Sound off — click to turn on" : "Sound on — click to mute"} aria-label="Toggle alert sound">{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
          <button onClick={() => setBell(!bell)} className="relative p-2 rounded-full hover:bg-black/5 transition" aria-label="Notifications"><Bell size={19} className={cx(unread ? "text-[var(--c-primary)]" : "", ring && "bell-ring")} />{unread > 0 && <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 rounded-full bg-[var(--c-accent)] text-white text-[10px] grid place-items-center animate-pulse">{unread}</span>}</button>
            {bell && (
              <div className="absolute right-0 top-11 w-80 max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-black/5 overflow-hidden page-enter">
                <div className="flex justify-between items-center p-3 border-b"><b>Live notifications</b><button onClick={markRead} className="text-xs text-[var(--c-primary)]">Mark all read</button></div>
                <div className="max-h-96 overflow-y-auto">
                  {notes.length === 0 && <p className="p-4 text-sm text-gray-500">Nothing yet.</p>}
                  {notes.map((n) => (
                    <Link key={n.id} href={n.link || "#"} onClick={() => setBell(false)} className={cx("block px-3 py-2.5 border-b last:border-0 hover:bg-gray-50 transition", !n.isRead && "bg-[color-mix(in_srgb,var(--c-primary)_6%,#fff)]")}>
                      <b className="text-sm block">{n.title}</b><span className="text-xs text-gray-500">{n.body} · {timeAgo(n.createdAt)}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
          <Link href="/admin/profile" className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-black/5 transition">
            <span className="w-8 h-8 rounded-full bg-gradient-brand text-white grid place-items-center text-sm font-bold">{(user.name || "A").charAt(0).toUpperCase()}</span>
            <span className="hidden sm:block text-sm leading-tight"><b>{user.name}</b><span className="block text-xs text-gray-500 capitalize">{user.role}</span></span>
          </Link>
          <button onClick={logout} className="p-2 rounded-full hover:bg-red-50 hover:text-red-600 transition" title="Log out" aria-label="Log out"><LogOut size={18} /></button>
        </header>
        <main key={path} className="a-page p-4 md:p-8 max-w-[1400px]">{children}</main>
      </div>

      {cmd && (
        <div className="fixed inset-0 z-[120] bg-black/30 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4" onClick={() => setCmd(false)}>
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-black/5 overflow-hidden page-enter" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 px-4 border-b"><Search size={17} className="text-gray-400" />
              <input autoFocus value={cq} onChange={(e) => { setCq(e.target.value); setCi(0); }} placeholder="Search pages, settings, actions…" className="flex-1 py-3.5 outline-none text-[15px]"
                onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setCi((x) => Math.min(x + 1, hits.length - 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setCi((x) => Math.max(x - 1, 0)); } if (e.key === "Enter" && hits[ci]) goHit(hits[ci].h); }} />
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">Esc</kbd>
            </div>
            <div className="max-h-80 overflow-y-auto p-2">
              {hits.length === 0 && <p className="p-4 text-sm text-gray-500">No match.</p>}
              {hits.map((h, k) => (
                <button key={h.h} onMouseEnter={() => setCi(k)} onClick={() => goHit(h.h)} className={cx("w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition", k === ci ? "bg-[color-mix(in_srgb,var(--c-primary)_9%,#fff)] text-[var(--c-primary)]" : "")}>
                  <span className="flex-1 font-medium">{h.l}</span><span className="text-xs text-gray-400">{h.g}</span>{k === ci && <CornerDownLeft size={14} />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <Link href={toast.link || "#"} onClick={() => setToast(null)} className="toast-in fixed top-16 right-4 z-[90] bg-white rounded-2xl shadow-2xl border border-black/5 w-[340px] max-w-[calc(100vw-2rem)] overflow-hidden">
          <span className="flex gap-3 p-4">
            <span className="w-11 h-11 rounded-2xl bg-gradient-brand text-white grid place-items-center shrink-0 shadow"><Bell size={19} className="bell-ring" /></span>
            <span className="min-w-0"><span className="text-[10px] font-bold uppercase tracking-widest text-[var(--c-primary)]">Just now</span><b className="block text-sm leading-snug">{toast.title}</b><span className="text-xs text-gray-500 line-clamp-2">{toast.body}</span></span>
          </span>
          <span className="block h-1 bg-gradient-brand toast-bar" />
        </Link>
      )}
    </div>
  );
}
