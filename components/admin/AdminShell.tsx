"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bell, LogOut, Menu, X, ExternalLink, Settings, Palette, Navigation, PanelBottom, CreditCard, Mail, Send, LayoutDashboard, UserCircle, Sparkles } from "lucide-react";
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
  useEffect(() => {
    fetch("/api/admin/notifications?audience=admin&limit=20").then((r) => r.json()).then((j) => setNotes(j.rows || []));
    const es = new EventSource("/api/realtime?channel=admin");
    es.addEventListener("notification", (e: MessageEvent) => {
      const n = JSON.parse(e.data);
      setNotes((x) => [n, ...x].slice(0, 30));
      setToast(n);
      setTimeout(() => setToast(null), 6000);
      try {
        audio.current ||= new AudioContext();
        const o = audio.current.createOscillator(), g = audio.current.createGain();
        o.frequency.value = 880; g.gain.value = 0.05; o.connect(g); g.connect(audio.current.destination); o.start(); o.stop(audio.current.currentTime + 0.15);
      } catch {}
      window.dispatchEvent(new CustomEvent("admin-live", { detail: n }));
    });
    return () => es.close();
  }, []);

  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/admin/login"); }
  async function markRead() { await fetch("/api/admin/mark-read", { method: "POST" }); setNotes((x) => x.map((n) => ({ ...n, isRead: true }))); }

  const groups = ["Content", "Fundraising", "People", "Engagement", "System"] as const;
  const Item = ({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string; active: boolean }) => (
    <Link href={href} className={cx("flex items-center gap-3 px-3 py-2 rounded-xl text-[14px] transition", active ? "bg-white text-[#1b1430] font-semibold shadow" : "text-white/75 hover:bg-white/10 hover:text-white")}>{icon}{label}</Link>
  );

  return (
    <div className="min-h-screen bg-[#f6f5fb] text-[15px]" style={{ fontSize: 15 }}>
      <aside className={cx("fixed inset-y-0 left-0 z-50 w-64 text-white flex flex-col transition-transform lg:translate-x-0", side ? "translate-x-0" : "-translate-x-full")} style={{ background: "linear-gradient(180deg,#1b1430,#2a1846 60%,#3b1d4e)" }}>
        <div className="flex items-center gap-2 p-4 border-b border-white/10">
          {logo && <img src={logo} alt="" className="w-9 h-9 rounded-lg bg-white object-contain p-0.5" />}
          <div className="flex-1"><b className="font-head">{siteName}</b><div className="text-[11px] text-white/50">Admin dashboard</div></div>
          <button className="lg:hidden" onClick={() => setSide(false)}><X size={18} /></button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-4 no-scrollbar">
          <Item href="/admin" icon={<LayoutDashboard size={17} />} label="Dashboard" active={path === "/admin"} />
          {groups.map((g) => (
            <div key={g}>
              <div className="px-3 text-[10px] uppercase tracking-widest text-white/40 mb-1">{g}</div>
              {RESOURCES.filter((r) => r.group === g && (user.role === "admin" || r.key !== "users")).map((r) => (
                <Item key={r.key} href={`/admin/r/${r.key}`} icon={<Icon name={r.icon} size={17} />} label={r.label} active={path.startsWith(`/admin/r/${r.key}`)} />
              ))}
              {g === "Engagement" && <Item href="/admin/broadcast" icon={<Send size={17} />} label="Email broadcast" active={path === "/admin/broadcast"} />}
            </div>
          ))}
          {user.role === "admin" && (
            <div>
              <div className="px-3 text-[10px] uppercase tracking-widest text-white/40 mb-1">Settings</div>
              {SETTINGS_TABS.map(({ k, l, I }) => <Item key={k} href={`/admin/settings/${k}`} icon={<I size={17} />} label={l} active={path === `/admin/settings/${k}`} />)}
            </div>
          )}
        </nav>
      </aside>
      {side && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setSide(false)} />}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b flex items-center gap-3 px-4 h-14">
          <button className="lg:hidden p-2" onClick={() => setSide(true)}><Menu size={20} /></button>
          <div className="flex-1" />
          <a href="/" target="_blank" className="btn btn-ghost !py-1.5 !px-3 text-sm"><ExternalLink size={15} /> <span className="hidden sm:inline">View site</span></a>
          <div className="relative">
            <button onClick={() => setBell(!bell)} className="relative p-2 rounded-full hover:bg-gray-100"><Bell size={19} />{unread > 0 && <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 rounded-full bg-[var(--c-accent)] text-white text-[10px] grid place-items-center">{unread}</span>}</button>
            {bell && (
              <div className="absolute right-0 top-11 w-80 max-w-[90vw] bg-white rounded-2xl shadow-2xl border overflow-hidden">
                <div className="flex justify-between items-center p-3 border-b"><b>Live notifications</b><button onClick={markRead} className="text-xs text-[var(--c-primary)]">Mark all read</button></div>
                <div className="max-h-96 overflow-y-auto">
                  {notes.length === 0 && <p className="p-4 text-sm text-gray-500">Nothing yet.</p>}
                  {notes.map((n) => (
                    <Link key={n.id} href={n.link || "#"} onClick={() => setBell(false)} className={cx("block px-3 py-2.5 border-b last:border-0 hover:bg-gray-50", !n.isRead && "bg-orange-50/60")}>
                      <b className="text-sm block">{n.title}</b><span className="text-xs text-gray-500">{n.body} · {timeAgo(n.createdAt)}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
          <Link href="/admin/profile" className="flex items-center gap-2 pl-2"><UserCircle size={26} className="text-gray-400" /><span className="hidden sm:block text-sm leading-tight"><b>{user.name}</b><span className="block text-xs text-gray-500 capitalize">{user.role}</span></span></Link>
          <button onClick={logout} className="p-2 rounded-full hover:bg-gray-100" title="Log out"><LogOut size={18} /></button>
        </header>
        <main className="p-4 md:p-8 max-w-[1400px]">{children}</main>
      </div>

      {toast && (
        <Link href={toast.link || "#"} className="fixed bottom-5 right-5 z-[90] bg-white rounded-2xl shadow-2xl border p-4 w-80 page-enter flex gap-3">
          <span className="w-10 h-10 rounded-full bg-gradient-brand text-white grid place-items-center shrink-0"><Bell size={18} /></span>
          <span><b className="block text-sm">{toast.title}</b><span className="text-xs text-gray-500">{toast.body}</span></span>
        </Link>
      )}
    </div>
  );
}
