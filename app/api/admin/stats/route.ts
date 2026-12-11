import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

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
  return NextResponse.json({ raised, count, month, donors, subs, unread, apps, pending, wall, members, monthly: monthly.reverse(), byCause, recent, notifications });
}
