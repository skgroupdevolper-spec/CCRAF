import { NextResponse } from "next/server";
import { all } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { getSettings } from "@/lib/settings";

export async function POST(req: Request) {
  const { subject, html, testTo } = await req.json().catch(() => ({}));
  if (!subject || !html) return NextResponse.json({ error: "Subject and content are required" }, { status: 400 });
  const s = await getSettings();
  if (!s.email.smtp.host) return NextResponse.json({ error: "Configure SMTP first (Settings → Email)" }, { status: 400 });
  if (testTo) {
    const r = await sendMail({ to: testTo, subject, html });
    return r.ok ? NextResponse.json({ ok: true, sent: 1 }) : NextResponse.json({ error: r.error }, { status: 400 });
  }
  const subs = await all("subscribers", { active: true }, "id ASC", 5000);
  let sent = 0, failed = 0;
  for (const sub of subs) {
    const r = await sendMail({ to: sub.email, subject, html: html + `<p style="font-size:12px;color:#888">You receive this because you subscribed to ${s.general.siteName}.</p>`, vars: { name: sub.name || "friend" } });
    r.ok ? sent++ : failed++;
  }
  return NextResponse.json({ ok: true, sent, failed, total: subs.length });
}
