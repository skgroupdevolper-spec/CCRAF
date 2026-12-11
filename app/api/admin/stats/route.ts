import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import bcrypt from "bcryptjs";

export async function GET() {
  const one = async (q: string) => Number((await sql(q))[0]?.n || 0);
  const [raised, count, month, donors, subs, unread, apps, pending, wall, members] = await Promise.all([
    one(`SELECT COALESCE(SUM(amount),0) n FROM donations WHERE status='paid'`),
    one(`SELECT COUNT(*) n FROM donations WHERE status='paid'`),
    one(`SELECT COALESCE(SUM(amount),0) n FROM donations WHERE status='paid' AND substr(COALESCE(paidAt, createdAt),1,7) = strftime('%Y-%m','now')`),
    one(`SELECT COUNT(DISTINCT email) n FROM donations WHERE status='paid'`),
    one(`SELECT COUNT(*) n FROM subscribers WHERE active=1`),
    one(`SELECT COUNT(*) n FROM messages WHERE COALESCE(isRead,0)=0`),
    one(`SELECT COUNT(*) n FROM applications WHERE status='new'`),
    one(`SELECT COUNT(*) n FROM donations WHERE status='pending'`),
    one(`SELECT COUNT(*) n FROM donations WHERE status='paid' AND showOnWall=1 AND COALESCE(wallApproved,0)=0`),
    one(`SELECT COUNT(*) n FROM applications WHERE COALESCE(published,0)=0 AND status IN ('new','reviewing')`),
  ]);
  const monthly = await sql(`SELECT substr(COALESCE(paidAt, createdAt),1,7) m, SUM(amount) total, COUNT(*) c FROM donations WHERE status='paid' GROUP BY m ORDER BY m DESC LIMIT 12`);
  const byCause = await sql(`SELECT COALESCE(campaignTitle,'General Fund') t, SUM(amount) total FROM donations WHERE status='paid' GROUP BY t ORDER BY total DESC LIMIT 6`);
  const recent = await sql(`SELECT id, name, amount, campaignTitle, method, status, createdAt FROM donations ORDER BY id DESC LIMIT 8`);
  const notifications = await sql(`SELECT * FROM notifications WHERE audience='admin' ORDER BY id DESC LIMIT 15`);
  // go-live checklist: what still needs your real details
  const st = await getSettings();
  const admins = await sql(`SELECT passwordHash FROM users WHERE role='admin'`);
  const defaultPw = (await Promise.all(admins.map((a: any) => bcrypt.compare(process.env.ADMIN_PASSWORD || "Admin@12345", String(a.passwordHash || ""))))).some(Boolean);
  const P = st.payments as any, E = (st as any).email, F = (st as any).features || {};
  const setup = [
    { k: "pw", ok: !defaultPw, l: "Change the default admin password", h: "/admin/profile" },
    { k: "rzp", ok: !!(P?.razorpay?.keyId && P?.razorpay?.keySecret), l: "Add Razorpay API keys", h: "/admin/settings/payments" },
    { k: "demo", ok: !P?.demoMode, l: "Turn off payment demo mode (accept real donations)", h: "/admin/settings/payments" },
    { k: "upi", ok: !!P?.upi?.vpa && P.upi.vpa !== "ccraf@upi", l: "Enter your real UPI ID", h: "/admin/settings/payments" },
    { k: "bank", ok: !!P?.bank?.accountNo && !/X{4}/.test(P.bank.accountNo) && !/X{4}/.test(P.bank.ifsc || ""), l: "Enter your real bank account & IFSC", h: "/admin/settings/payments" },
    { k: "org", ok: !!P?.org?.pan && !/X{4}|^Add /.test(P.org.pan + "|" + P.org.reg80G), l: "Add PAN & 80G / 12A numbers for receipts", h: "/admin/settings/payments" },
    { k: "smtp", ok: !!(E?.smtp?.host && E?.smtp?.user), l: "Connect email (SMTP) for receipts & alerts", h: "/admin/settings/email" },
    { k: "ig", ok: !!(F?.instagram?.accessToken || (st as any).instagram?.accessToken), l: "Connect Instagram for the live feed", h: "/admin/settings/features" },
  ];
  return NextResponse.json({ setup, raised, count, month, donors, subs, unread, apps, pending, wall, members, monthly: monthly.reverse(), byCause, recent, notifications });
}
