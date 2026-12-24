import "server-only";
import nodemailer from "nodemailer";
import { getSettings } from "./settings";
import { fill } from "./utils";

const codespaceUrl = () => (process.env.CODESPACE_NAME && process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN ? `https://${process.env.CODESPACE_NAME}-${process.env.PORT || 3000}.${process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}` : "");
/** Public address of the website (used for links and images inside emails). */
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") || codespaceUrl() || "http://localhost:3000").replace(/\/$/, "");

type S = Awaited<ReturnType<typeof getSettings>>;
const esc = (s: any) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const abs = (u?: string) => (!u ? "" : /^https?:/i.test(u) ? u : siteUrl() + (u.startsWith("/") ? u : "/" + u));

/** Extra, structured parts of an email around the editable body. */
export type MailExtras = {
  preheader?: string;                    // grey preview text in the inbox
  hero?: { emoji?: string; title: string; subtitle?: string };
  highlight?: { label: string; value: string; note?: string }; // big number box (e.g. donation amount)
  details?: { title?: string; rows: [string, string][] };     // summary table of what was submitted
  steps?: { title?: string; items: string[] };                // "what happens next"
  cta?: { label: string; url: string };
  cta2?: { label: string; url: string };
  footerNote?: string;
  admin?: boolean;                        // internal alert style
};

/** Branded, mobile-friendly email layout built from the website theme (works in Gmail, Outlook, Apple Mail). */
export function layout(body: string, s: S, x: MailExtras = {}) {
  const t = s.theme, P = t.primary || "#f97316", A = t.accent || "#db2777", H = t.highlight || "#7c3aed", G = t.secondary || "#0d9488";
  const grad = `linear-gradient(120deg, ${P}, ${A} 55%, ${H})`;
  const font = `'${t.bodyFont || "Segoe UI"}', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
  const head = `'${t.headingFont || "Poppins"}', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`;
  const logo = abs(s.general.logo);
  const btn = (c: { label: string; url: string }, ghost = false) =>
    `<a href="${esc(abs(c.url))}" style="display:inline-block;padding:13px 26px;border-radius:999px;font:600 15px ${head};text-decoration:none;${ghost ? `color:${P};background:#fff;border:2px solid ${P}` : `color:#fff;background:${P};background-image:${grad}`}">${esc(c.label)}</a>`;
  const soc = Object.entries(s.social || {}).filter(([, u]) => u).map(([k, u]) =>
    `<a href="${esc(u)}" style="display:inline-block;margin:0 4px;padding:6px 11px;border-radius:999px;background:#ffffff14;color:#fff;font:600 11px ${font};text-decoration:none;text-transform:capitalize">${esc(k)}</a>`).join("");

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only">
<title>${esc(s.general.siteName)}</title>
<style>@media (max-width:620px){.wrap{width:100%!important}.px{padding-left:20px!important;padding-right:20px!important}.h1{font-size:24px!important}.big{font-size:30px!important}.hide-sm{display:none!important}}</style></head>
<body style="margin:0;padding:0;background:#f5f1ee;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(x.preheader || x.hero?.subtitle || "")}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f1ee"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:22px;overflow:hidden;box-shadow:0 10px 30px -12px rgba(40,20,60,.25)">

  <!-- header -->
  <tr><td style="background:${P};background-image:${grad};padding:0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td class="px" style="padding:22px 32px">
        ${logo ? `<img src="${esc(logo)}" alt="${esc(s.general.siteName)}" height="46" style="display:block;height:46px;width:auto;border:0">` : `<span style="font:800 22px ${head};color:#fff">${esc(s.general.siteName)}</span>`}
      </td>
      <td class="px hide-sm" align="right" style="padding:22px 32px;font:600 11px ${font};color:#ffffffcc;letter-spacing:.12em;text-transform:uppercase">${x.admin ? "Admin alert" : esc(s.general.tagline || "")}</td>
    </tr></table>
    ${x.hero ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td class="px" style="padding:6px 32px 34px">
      ${x.hero.emoji ? `<div style="width:56px;height:56px;line-height:56px;text-align:center;border-radius:18px;background:#ffffff26;font-size:28px;margin-bottom:14px">${x.hero.emoji}</div>` : ""}
      <h1 class="h1" style="margin:0;font:800 28px/1.2 ${head};color:#ffffff">${esc(x.hero.title)}</h1>
      ${x.hero.subtitle ? `<p style="margin:10px 0 0;font:400 16px/1.5 ${font};color:#ffffffe6">${esc(x.hero.subtitle)}</p>` : ""}
    </td></tr></table>` : ""}
  </td></tr>

  ${x.highlight ? `<tr><td class="px" style="padding:28px 32px 0">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-radius:18px;background:#fff7f0;border:1px solid ${P}33"><tr><td align="center" style="padding:22px">
      <div style="font:700 11px ${font};letter-spacing:.14em;text-transform:uppercase;color:${G}">${esc(x.highlight.label)}</div>
      <div class="big" style="font:800 38px/1.15 ${head};color:${P};margin-top:6px">${esc(x.highlight.value)}</div>
      ${x.highlight.note ? `<div style="font:400 14px ${font};color:#6b6475;margin-top:6px">${esc(x.highlight.note)}</div>` : ""}
    </td></tr></table></td></tr>` : ""}

  <!-- body -->
  <tr><td class="px" style="padding:28px 32px 8px;font:400 16px/1.7 ${font};color:#2b2533">${body}</td></tr>

  ${x.details?.rows?.length ? `<tr><td class="px" style="padding:12px 32px 4px">
    ${x.details.title ? `<div style="font:700 13px ${head};color:#2b2533;margin-bottom:8px">${esc(x.details.title)}</div>` : ""}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-radius:14px;overflow:hidden;border:1px solid #eee6e0">
      ${x.details.rows.map(([k, v], i) => `<tr style="background:${i % 2 ? "#fff" : "#faf7f5"}"><td style="padding:10px 14px;font:600 13px ${font};color:#7a7287;width:38%;vertical-align:top">${esc(k)}</td><td style="padding:10px 14px;font:400 14px/1.5 ${font};color:#2b2533">${v}</td></tr>`).join("")}
    </table></td></tr>` : ""}

  ${x.steps?.items?.length ? `<tr><td class="px" style="padding:20px 32px 4px">
    <div style="font:700 15px ${head};color:#2b2533;margin-bottom:10px">${esc(x.steps.title || "What happens next")}</div>
    ${x.steps.items.map((it, i) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 10px"><tr>
      <td style="vertical-align:top"><div style="width:28px;height:28px;line-height:28px;border-radius:50%;text-align:center;font:700 13px ${head};color:#fff;background:${[P, A, H, G][i % 4]}">${i + 1}</div></td>
      <td style="padding-left:12px;font:400 15px/1.55 ${font};color:#4a4356">${esc(it)}</td></tr></table>`).join("")}
  </td></tr>` : ""}

  ${x.cta ? `<tr><td class="px" align="left" style="padding:22px 32px 6px">${btn(x.cta)}${x.cta2 ? `&nbsp;&nbsp;${btn(x.cta2, true)}` : ""}</td></tr>` : ""}

  <tr><td class="px" style="padding:24px 32px 30px">
    <div style="height:1px;background:#eee6e0;margin-bottom:18px"></div>
    <p style="margin:0;font:400 14px/1.6 ${font};color:#6b6475">${x.footerNote ? esc(x.footerNote) : x.admin ? "This alert was sent automatically by your website." : /Team\s/i.test(body) ? "Have a question? Simply reply to this email — a real person will read it." : `With gratitude,<br><b style="color:#2b2533">Team ${esc(s.general.siteName)}</b>`}</p>
  </td></tr>

  <!-- footer -->
  <tr><td style="background:#1d1530;padding:26px 32px" class="px" align="center">
    <div style="font:700 14px ${head};color:#fff">${esc(s.general.fullName || s.general.siteName)}</div>
    <div style="font:400 12px/1.6 ${font};color:#ffffffa6;margin-top:6px">${esc(s.contact.address || "")}<br>${esc(s.contact.phone || "")}${s.contact.phone && s.contact.email ? " · " : ""}<a href="mailto:${esc(s.contact.email)}" style="color:#ffffffd9">${esc(s.contact.email || "")}</a></div>
    ${soc ? `<div style="margin-top:14px">${soc}</div>` : ""}
    <div style="margin-top:14px"><a href="${esc(siteUrl())}" style="font:600 12px ${font};color:${P};text-decoration:none">Visit our website →</a></div>
  </td></tr>
</table>
<div style="font:400 11px Arial,sans-serif;color:#9b93a6;margin-top:14px">12A · 80G · CSR-1 registered not-for-profit · Jaipur, Rajasthan</div>
</td></tr></table></body></html>`;
}

function transport(s: S) {
  const smtp = s.email.smtp;
  return nodemailer.createTransport({
    host: smtp.host, port: Number(smtp.port) || 587, secure: !!smtp.secure || Number(smtp.port) === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000, // a slow mail server never blocks the site
  });
}

/** Build the final HTML (also used by the admin preview). */
export async function renderMail(html: string, vars: Record<string, any> = {}, extras: MailExtras = {}) {
  const s = await getSettings();
  const v = { site: s.general.siteName, siteUrl: siteUrl(), ...vars };
  const f = (t?: string) => (t ? fill(t, v) : t);
  const x: MailExtras = { ...extras, hero: extras.hero && { ...extras.hero, title: f(extras.hero.title)!, subtitle: f(extras.hero.subtitle) }, preheader: f(extras.preheader) };
  return layout(fill(html, v), s, x);
}

export async function sendMail(opts: { to: string; subject: string; html: string; vars?: Record<string, any>; extras?: MailExtras; replyTo?: string }) {
  const s = await getSettings();
  const smtp = s.email.smtp;
  if (!smtp.host || !opts.to) {
    console.info(`[mail] SMTP not configured – skipped "${opts.subject}" to ${opts.to}`);
    return { ok: false, skipped: true };
  }
  const vars = { site: s.general.siteName, siteUrl: siteUrl(), ...(opts.vars || {}) };
  try {
    await transport(s).sendMail({
      from: `"${smtp.fromName || s.general.siteName}" <${smtp.fromEmail || smtp.user}>`,
      to: opts.to, replyTo: opts.replyTo,
      subject: fill(opts.subject, vars),
      html: await renderMail(opts.html, vars, opts.extras),
    });
    return { ok: true };
  } catch (e: any) {
    console.error("[mail] failed:", e?.message);
    return { ok: false, error: e?.message };
  }
}

export type TemplateKey = "donation" | "donationPending" | "contact" | "application" | "subscribe";

/** Design parts for each customer email (text stays editable in Settings → Email). */
export function templateExtras(key: TemplateKey, v: Record<string, any> = {}): MailExtras {
  const kindLabel = ({ volunteer: "volunteer", partner: "partnership", internship: "internship", career: "job" } as any)[v.kind] || v.kind || "";
  switch (key) {
    case "donation": return {
      preheader: "Your donation is confirmed — your 80G receipt is inside.",
      hero: { emoji: "💛", title: "Thank you, {{name}}!", subtitle: "Your kindness is already at work in our communities." },
      highlight: { label: "Donation received", value: `₹${v.amount ?? ""}`, note: `towards ${v.cause ?? "General Fund"}` },
      details: { title: "Your receipt", rows: [["Receipt no.", esc(v.receiptNo)], ["Cause", esc(v.cause)], ["Tax benefit", "Eligible under Section 80G"]] },
      cta: { label: "Download 80G receipt", url: v.receiptUrl || "/donate" }, cta2: { label: "See our impact", url: "/updates" },
    };
    case "donationPending": return {
      preheader: "We've got your transfer details and will confirm shortly.",
      hero: { emoji: "⏳", title: "We're confirming your donation", subtitle: "Thank you, {{name}} — this usually takes less than one working day." },
      highlight: { label: `${String(v.method || "UPI").toUpperCase()} transfer reported`, value: `₹${v.amount ?? ""}`, note: v.utr ? `Reference / UTR: ${v.utr}` : undefined },
      steps: { items: ["Our team matches your reference number with our bank statement.", "As soon as it's verified you'll get a thank-you email with your 80G receipt.", "Questions? Just reply to this email."] },
    };
    case "contact": return {
      preheader: "We've received your message and will reply soon.",
      hero: { emoji: "✉️", title: "We got your message", subtitle: "Thanks for writing to us, {{name}}." },
      details: v.message ? { title: "Your message", rows: [...(v.subject ? [["Subject", esc(v.subject)] as [string, string]] : []), ["Message", esc(v.message).replace(/\n/g, "<br>")]] } : undefined,
      steps: { items: ["A member of our team reads every message personally.", "You'll hear back from us within 2 working days.", "For anything urgent, call us on the number below."] },
      cta: { label: "Explore our work", url: "/focus-areas" },
    };
    case "application": return {
      preheader: `Your ${kindLabel} application has reached us.`,
      hero: { emoji: "🤝", title: "Application received!", subtitle: `Thank you for wanting to join CCRAF as a ${kindLabel}, {{name}}.` },
      details: v.summary?.length ? { title: "What you sent us", rows: v.summary } : undefined,
      steps: { items: ["Our team reviews your application carefully.", "If it's a good fit, we'll contact you by phone or email for a short conversation.", "Once approved, your profile can appear on our website's community wall."] },
      cta: { label: "Meet our team", url: "/our-team" }, cta2: { label: "Our programmes", url: "/focus-areas" },
    };
    case "subscribe": return {
      preheader: "Welcome! Stories, updates and ways to help — straight to your inbox.",
      hero: { emoji: "🌱", title: "Welcome to the CCRAF family", subtitle: "You'll now hear first about our stories, events and campaigns." },
      steps: { title: "Here's what to expect", items: ["A quarterly newsletter with highlights from the field.", "Invitations to events, workshops and volunteering drives.", "Simple ways to support causes that matter to you."] },
      cta: { label: "Read our latest stories", url: "/blog" }, cta2: { label: "Donate", url: "/donate" },
    };
  }
}

export async function sendTemplate(key: TemplateKey, to: string, vars: Record<string, any>) {
  const s = await getSettings();
  const t: any = s.email.templates;
  const subject = t[key + "Subject"] || DEFAULT_TEMPLATES[key + "Subject"];
  const body = t[key + "Body"] || DEFAULT_TEMPLATES[key + "Body"];
  return sendMail({ to, subject, html: body, vars, extras: templateExtras(key, vars), replyTo: s.email.adminEmail || undefined });
}

export const DEFAULT_TEMPLATES: Record<string, string> = {
  donationPendingSubject: "We received your donation details, {{name}}",
  donationPendingBody: "<p>Dear {{name}},</p><p>Thank you for your generous gift. We've received your transfer details and our team will verify them shortly. Your 80G receipt will be emailed as soon as it's confirmed.</p>",
};

/** Internal alert to the admin inbox — same branded look plus a "View in admin" button. */
export async function notifyAdminByEmail(kind: keyof S["email"]["notify"], subject: string, html: string, opts: { link?: string; rows?: [string, string][]; emoji?: string } = {}) {
  const s = await getSettings();
  if (!s.email.notify[kind] || !s.email.adminEmail) return;
  return sendMail({
    to: s.email.adminEmail, subject, html,
    extras: { admin: true, preheader: subject, hero: { emoji: opts.emoji || "🔔", title: subject }, details: opts.rows?.length ? { rows: opts.rows } : undefined, cta: opts.link ? { label: "Open in admin", url: opts.link } : { label: "Open admin dashboard", url: "/admin" } },
  });
}
