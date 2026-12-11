import "server-only";
import nodemailer from "nodemailer";
import { getSettings } from "./settings";
import { fill } from "./utils";

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")).replace(/\/$/, "");

function layout(html: string, s: Awaited<ReturnType<typeof getSettings>>) {
  const p = s.theme.primary;
  return `<!doctype html><html><body style="margin:0;background:#f6f6f6;font-family:Arial,Helvetica,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:14px;overflow:hidden">
  <tr><td style="background:${p};padding:20px 28px;color:#fff;font-size:20px;font-weight:bold">
    ${s.general.logo ? `<img src="${s.general.logo}" alt="" height="40" style="vertical-align:middle;background:#fff;border-radius:8px;padding:4px;margin-right:10px">` : ""}${s.general.siteName}</td></tr>
  <tr><td style="padding:28px;color:#1f2937;font-size:15px;line-height:1.6">${html}</td></tr>
  <tr><td style="padding:18px 28px;background:#fafafa;color:#6b7280;font-size:12px">${s.general.fullName}<br>${s.contact.address}<br>${s.contact.phone} · ${s.contact.email}</td></tr>
  </table></td></tr></table></body></html>`;
}

export async function sendMail(opts: { to: string; subject: string; html: string; vars?: Record<string, any> }) {
  const s = await getSettings();
  const smtp = s.email.smtp;
  if (!smtp.host || !opts.to) {
    console.info(`[mail] SMTP not configured – skipped "${opts.subject}" to ${opts.to}`);
    return { ok: false, skipped: true };
  }
  const transport = nodemailer.createTransport({
    host: smtp.host, port: Number(smtp.port) || 587, secure: !!smtp.secure || Number(smtp.port) === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
  });
  const vars = { site: s.general.siteName, siteUrl: siteUrl(), ...(opts.vars || {}) };
  try {
    await transport.sendMail({
      from: `"${smtp.fromName || s.general.siteName}" <${smtp.fromEmail || smtp.user}>`,
      to: opts.to,
      subject: fill(opts.subject, vars),
      html: layout(fill(opts.html, vars), s),
    });
    return { ok: true };
  } catch (e: any) {
    console.error("[mail] failed:", e?.message);
    return { ok: false, error: e?.message };
  }
}

export async function sendTemplate(key: "donation" | "contact" | "application" | "subscribe", to: string, vars: Record<string, any>) {
  const s = await getSettings();
  const t: any = s.email.templates;
  return sendMail({ to, subject: t[key + "Subject"], html: t[key + "Body"], vars });
}

export async function notifyAdminByEmail(kind: keyof Awaited<ReturnType<typeof getSettings>>["email"]["notify"], subject: string, html: string) {
  const s = await getSettings();
  if (!s.email.notify[kind] || !s.email.adminEmail) return;
  return sendMail({ to: s.email.adminEmail, subject, html });
}
