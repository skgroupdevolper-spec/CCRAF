"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { IndianRupee, Users, Mail, ClipboardList, BellRing, TrendingUp, Clock, Plus, FileText, Megaphone, Palette, HandHeart, Heart } from "lucide-react";
import { inr, timeAgo, cx } from "@/lib/utils";
import Status from "@/components/admin/Status";

export default function Dashboard() {
  const [d, setD] = useState<any>(null);
  const load = () => fetch("/api/admin/stats").then((r) => r.json()).then(setD);
  useEffect(() => {
    load();
    const on = () => load();
    window.addEventListener("admin-live", on);
    return () => window.removeEventListener("admin-live", on);
  }, []);
  if (!d) return <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-28 rounded-2xl bg-white animate-pulse" />)}</div>;
  const kpis = [
    { l: "Total raised", v: inr(d.raised), I: IndianRupee, c: "#f97316", h: "/admin/r/donations?status=paid" },
    { l: "This month", v: inr(d.month), I: TrendingUp, c: "#db2777", h: "/admin/r/donations" },
    { l: "Donations", v: d.count, I: HandHeart, c: "#7c3aed", h: "/admin/r/donations" },
    { l: "Unique donors", v: d.donors, I: Users, c: "#0d9488", h: "/admin/r/donations" },
    { l: "Pending verification", v: d.pending, I: Clock, c: "#eab308", h: "/admin/r/donations?status=pending" },
    { l: "Subscribers", v: d.subs, I: BellRing, c: "#2563eb", h: "/admin/r/subscribers" },
    { l: "Unread messages", v: d.unread, I: Mail, c: "#ef4444", h: "/admin/r/messages?isRead=false" },
    { l: "New applications", v: d.apps, I: ClipboardList, c: "#16a34a", h: "/admin/r/applications?status=new" },
  ];
  const max = Math.max(1, ...d.monthly.map((m: any) => Number(m.total)));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl md:text-3xl">Dashboard</h1><p className="text-gray-500 text-sm">Live overview · updates automatically</p></div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/r/posts/new" className="btn btn-ghost !py-2 text-sm"><FileText size={15} /> New post</Link>
          <Link href="/admin/r/campaigns/new" className="btn btn-ghost !py-2 text-sm"><Plus size={15} /> New cause</Link>
          <Link href="/admin/r/announcements/new" className="btn btn-ghost !py-2 text-sm"><Megaphone size={15} /> Announcement</Link>
          <Link href="/admin/settings/theme" className="btn btn-primary !py-2 text-sm"><Palette size={15} /> Design</Link>
        </div>
      </div>
      {d.wall > 0 && (
        <Link href="/admin/r/donations?showOnWall=true&wallApproved=false" className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-brand text-white shadow">
          <Heart size={20} fill="currentColor" /><b className="flex-1">{d.wall} donor message{d.wall > 1 ? "s" : ""} waiting for your approval on the Donor Wall</b><span className="text-sm underline">Review →</span>
        </Link>
      )}
      {d.members > 0 && (
        <Link href="/admin/r/applications?published=false" className="flex items-center gap-3 p-4 rounded-2xl text-white shadow" style={{ background: "linear-gradient(120deg, var(--c-secondary), var(--c-highlight))" }}>
          <Users size={20} /><b className="flex-1">{d.members} new volunteer / partner / intern application{d.members > 1 ? "s" : ""} — approve to show them on the website</b><span className="text-sm underline">Review →</span>
        </Link>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ l, v, I, c, h }) => (
          <Link key={l} href={h} className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition">
            <span className="w-10 h-10 rounded-xl grid place-items-center text-white" style={{ background: c }}><I size={19} /></span>
            <div className="text-2xl font-bold font-head mt-3">{v}</div>
            <div className="text-sm text-gray-500">{l}</div>
          </Link>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm lg:col-span-2">
          <b>Donations by month</b>
          <div className="flex items-end gap-2 h-56 mt-6">
            {d.monthly.length === 0 && <p className="text-sm text-gray-500 m-auto">No paid donations yet.</p>}
            {d.monthly.map((m: any) => (
              <div key={m.m} className="flex-1 flex flex-col items-center gap-1 group">
                <span className="text-[10px] text-gray-500 opacity-0 group-hover:opacity-100">{inr(m.total)}</span>
                <div className="w-full max-w-14 rounded-t-lg bg-gradient-brand transition-all" style={{ height: `${(Number(m.total) / max) * 180}px`, minHeight: 4 }} />
                <span className="text-[10px] text-gray-500">{m.m?.slice(2)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <b>Top causes</b>
          <div className="space-y-3 mt-4">
            {d.byCause.map((c: any) => (
              <div key={c.t}><div className="flex justify-between text-sm"><span className="truncate pr-2">{c.t}</span><b>{inr(c.total)}</b></div>
                <div className="h-2 bg-gray-100 rounded-full mt-1"><div className="h-full rounded-full bg-gradient-brand" style={{ width: `${(Number(c.total) / Math.max(1, Number(d.byCause[0]?.total))) * 100}%` }} /></div></div>
            ))}
            {d.byCause.length === 0 && <p className="text-sm text-gray-500">—</p>}
          </div>
        </div>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between"><b>Recent donations</b><Link href="/admin/r/donations" className="text-sm text-[var(--c-primary)]">All →</Link></div>
          <table className="w-full text-sm mt-3">
            <tbody>
              {d.recent.map((r: any) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="py-2"><Link href={`/admin/r/donations/${r.id}`} className="font-semibold hover:underline">{r.name}</Link><div className="text-xs text-gray-500">{r.campaignTitle} · {timeAgo(r.createdAt)}</div></td>
                  <td className="text-right font-semibold">{inr(r.amount)}</td>
                  <td className="text-right pl-2"><Status s={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <b>Activity feed</b>
          <div className="mt-3 space-y-1">
            {d.notifications.map((n: any) => (
              <Link key={n.id} href={n.link || "#"} className="flex gap-3 p-2 rounded-lg hover:bg-gray-50">
                <span className={cx("w-2 h-2 rounded-full mt-2 shrink-0", n.isRead ? "bg-gray-300" : "bg-[var(--c-accent)]")} />
                <span className="text-sm"><b>{n.title}</b><span className="block text-xs text-gray-500">{n.body} · {timeAgo(n.createdAt)}</span></span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

