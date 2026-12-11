import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mail";
export async function POST(req: Request) {
  const { to } = await req.json().catch(() => ({}));
  const r = await sendMail({ to, subject: "Test email from {{site}}", html: "<p>🎉 Your SMTP settings are working.</p>" });
  if (r.skipped) return NextResponse.json({ error: "SMTP host is not configured" }, { status: 400 });
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: r.error }, { status: 400 });
}
