import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mail";
export async function POST(req: Request) {
  const { to } = await req.json().catch(() => ({}));
  const r = await sendMail({ to, subject: "Test email from {{site}}", html: "<p>Great news — your email settings are working. Donation receipts, auto-replies and admin alerts will now be delivered from your website.</p>", extras: { hero: { emoji: "🎉", title: "Your email is connected!", subtitle: "This is how every email from your website will look." }, cta: { label: "Open admin dashboard", url: "/admin" } } });
  if (r.skipped) return NextResponse.json({ error: "SMTP host is not configured" }, { status: 400 });
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: r.error }, { status: 400 });
}
