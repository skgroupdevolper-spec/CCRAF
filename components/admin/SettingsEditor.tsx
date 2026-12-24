"use client";
import { useEffect, useState } from "react";
import { Save, Loader2, Plus, Trash2, ChevronUp, ChevronDown, Send, Heart, RotateCcw } from "lucide-react";
import { FieldInput, ObjectList } from "./Fields";
import type { Field } from "@/lib/resources";
import { FONT_OPTIONS, DEFAULT_SETTINGS } from "@/lib/defaults";
import { ICON_NAMES } from "../Icon";
import { cx } from "@/lib/utils";

type F = Field & { path: string; half?: boolean };
const f = (path: string, label: string, type: Field["type"] = "text", extra: Partial<F> = {}): F => ({ name: path, path, label, type, ...extra });

const TABS: Record<string, { title: string; desc: string; groups: { title: string; fields: F[] }[] }> = {
  general: {
    title: "General & Contact", desc: "Organisation name, logo and contact details used across the site, emails and receipts.",
    groups: [
      { title: "Identity", fields: [f("general.siteName", "Short name", "text", { half: true }), f("general.tagline", "Tagline", "text", { half: true }), f("general.fullName", "Full legal name"), f("general.logo", "Logo", "image"), f("general.favicon", "Favicon", "image"), f("general.appIcon", "Phone app icon (square PNG, 512×512 — home screen & installed app)", "image"), f("general.showNameNextToLogo", "Show name next to logo", "boolean", { half: true }), f("general.logoBadge", "Show logo on a coloured badge (needed for white logos)", "boolean", { half: true })] },
      { title: "Contact", fields: [f("contact.phone", "Phone", "text", { half: true }), f("contact.whatsapp", "WhatsApp number (with country code, e.g. 9198…)", "text", { half: true }), f("contact.email", "Email", "email", { half: true }), f("contact.hours", "Office hours", "text", { half: true }), f("contact.address", "Corporate office address", "textarea"), f("contact.address2", "Second address (field office / centre)", "textarea"), f("contact.mapEmbed", "Google Maps embed URL", "url", { help: "Google Maps → Share → Embed a map → copy the src URL" })] },
      { title: "Social media", fields: [f("social.facebook", "Facebook", "url", { half: true }), f("social.instagram", "Instagram", "url", { half: true }), f("social.youtube", "YouTube", "url", { half: true }), f("social.twitter", "X / Twitter", "url", { half: true }), f("social.linkedin", "LinkedIn", "url", { half: true })] },
    ],
  },
  theme: {
    title: "Colours, Fonts & Design", desc: "Change the look of the whole website instantly.",
    groups: [
      { title: "Colours", fields: [f("theme.primary", "Primary", "color", { half: true }), f("theme.secondary", "Secondary", "color", { half: true }), f("theme.accent", "Accent", "color", { half: true }), f("theme.highlight", "Highlight", "color", { half: true }), f("theme.background", "Page background", "color", { half: true }), f("theme.surface", "Card background", "color", { half: true }), f("theme.text", "Text", "color", { half: true }), f("theme.muted", "Muted text", "color", { half: true })] },
      { title: "Typography", fields: [f("theme.headingFont", "Heading font", "select", { options: FONT_OPTIONS, half: true, required: true }), f("theme.bodyFont", "Body font", "select", { options: FONT_OPTIONS, half: true, required: true }), f("theme.baseFontSize", "Base font size (px, 14–20)", "number", { half: true }), f("theme.headingScale", "Heading size multiplier (0.8–1.3)", "number", { half: true })] },
      { title: "Shape & motion", fields: [f("theme.radius", "Corner roundness (px, 0–32)", "number", { half: true }), f("theme.buttonStyle", "Button style", "select", { options: ["pill", "rounded", "square"], half: true, required: true }), f("theme.enable3D", "3D hero objects", "boolean", { half: true }), f("theme.animations", "Scroll animations", "boolean", { half: true }), f("theme.customCss", "Custom CSS (advanced)", "textarea")] },
    ],
  },
  menu: {
    title: "Header & Menus", desc: "Top bar, header button, main navigation (with mega-menu dropdowns) and the mobile app bottom bar.",
    groups: [
      { title: "Header", fields: [f("header.showTopbar", "Show top bar", "boolean", { half: true }), f("header.sticky", "Sticky header", "boolean", { half: true }), f("header.topbarText", "Top bar message"), f("header.ctaText", "Header button text", "text", { half: true }), f("header.ctaLink", "Header button link", "text", { half: true }), f("header.showSubscribe", "Show updates bell", "boolean")] },
    ],
  },
  footer: {
    title: "Footer", desc: "Footer text, link columns and bottom links.",
    groups: [{ title: "Footer", fields: [f("footer.about", "About text", "textarea"), f("footer.copyright", "Copyright ({year} = current year)"), f("footer.showNewsletter", "Show newsletter box", "boolean")] }],
  },
  payments: {
    title: "Payments", desc: "Razorpay (UPI, cards, netbanking, wallets), UPI QR and bank transfer — the payment methods used in India.",
    groups: [
      { title: "General", fields: [f("payments.minAmount", "Minimum amount (₹)", "number", { half: true }), f("payments.receiptPrefix", "Receipt number prefix", "text", { half: true }), f("payments.presetAmounts", "Preset amounts", "tags"), f("payments.demoMode", "Demo mode (simulate payments when Razorpay keys are empty)", "boolean"), f("payments.thankYouMessage", "Thank-you message", "textarea")] },
      { title: "Razorpay", fields: [f("payments.razorpay.enabled", "Enable Razorpay", "boolean"), f("payments.razorpay.keyId", "Key ID (rzp_live_… / rzp_test_…)", "text", { half: true }), f("payments.razorpay.keySecret", "Key Secret", "password", { half: true }), f("payments.razorpay.webhookSecret", "Webhook secret", "password", { help: "Razorpay Dashboard → Webhooks → URL: https://YOUR-DOMAIN/api/razorpay/webhook · events: payment.captured, payment.failed, order.paid" })] },
      { title: "UPI QR (direct)", fields: [f("payments.upi.enabled", "Enable UPI QR", "boolean"), f("payments.upi.vpa", "UPI ID (VPA)", "text", { half: true }), f("payments.upi.payeeName", "Payee name", "text", { half: true }), f("payments.upi.qrImage", "Custom QR image (optional — auto-generated if empty)", "image")] },
      { title: "Bank transfer", fields: [f("payments.bank.enabled", "Enable bank transfer", "boolean"), f("payments.bank.accountName", "Account name"), f("payments.bank.accountNo", "Account number", "text", { half: true }), f("payments.bank.ifsc", "IFSC", "text", { half: true }), f("payments.bank.bankName", "Bank", "text", { half: true }), f("payments.bank.branch", "Branch", "text", { half: true })] },
      { title: "80G receipt details", fields: [f("payments.org.pan", "Organisation PAN", "text", { half: true }), f("payments.org.reg80G", "80G registration no.", "text", { half: true }), f("payments.org.reg12A", "12A registration no.", "text", { half: true }), f("payments.org.csr1", "CSR-1 no.", "text", { half: true }), f("payments.org.signatory", "Signatory name/title")] },
    ],
  },
  email: {
    title: "Email / SMTP", desc: "Outgoing email for receipts, auto-replies, admin alerts and newsletters. Works with Gmail/Google Workspace, Zoho, Hostinger, Amazon SES, Brevo etc.",
    groups: [
      { title: "SMTP server", fields: [f("email.smtp.host", "SMTP host (e.g. smtp.gmail.com)", "text", { half: true }), f("email.smtp.port", "Port (587 or 465)", "number", { half: true }), f("email.smtp.user", "Username", "text", { half: true }), f("email.smtp.pass", "Password / App password", "password", { half: true }), f("email.smtp.secure", "Use SSL (port 465)", "boolean"), f("email.smtp.fromName", "From name", "text", { half: true }), f("email.smtp.fromEmail", "From email", "email", { half: true })] },
      { title: "Admin alerts", fields: [f("email.adminEmail", "Send admin alerts to"), f("email.notify.donation", "New donations", "boolean", { half: true }), f("email.notify.message", "Contact messages", "boolean", { half: true }), f("email.notify.application", "Applications", "boolean", { half: true }), f("email.notify.subscriber", "New subscribers", "boolean", { half: true })] },
      { title: "Email templates — variables: {{name}} {{amount}} {{cause}} {{receiptNo}} {{receiptUrl}} {{kind}}", fields: [f("email.templates.donationSubject", "Donation receipt subject"), f("email.templates.donationBody", "Donation receipt body", "richtext"), f("email.templates.donationPendingSubject", "UPI / bank pending email subject"), f("email.templates.donationPendingBody", "UPI / bank pending email body", "richtext"), f("email.templates.contactSubject", "Contact auto-reply subject"), f("email.templates.contactBody", "Contact auto-reply body", "richtext"), f("email.templates.applicationSubject", "Application auto-reply subject"), f("email.templates.applicationBody", "Application auto-reply body", "richtext"), f("email.templates.subscribeSubject", "Welcome email subject"), f("email.templates.subscribeBody", "Welcome email body", "richtext")] },
    ],
  },
  features: {
    title: "Features, Instagram & SEO", desc: "App-like features, live notifications, the Instagram live feed and search engine settings.",
    groups: [
      { title: "Features", fields: [f("features.liveDonationToasts", "Show live 'X just donated' pop-ups to visitors", "boolean"), f("features.whatsappButton", "Floating WhatsApp button", "boolean"), f("features.pwa", "Installable mobile app (PWA) + offline mode", "boolean")] },
      { title: "Instagram live feed", fields: [f("instagram.handle", "Instagram username (without @)", "text", { half: true }), f("instagram.cacheMinutes", "Refresh every (minutes)", "number", { half: true }), f("instagram.accessToken", "Instagram access token (long-lived)", "password", { help: "Meta for Developers → create app → add 'Instagram API with Instagram Login' → connect @ccraf_india (Business/Creator account) → generate access token → paste here. The token is renewed automatically. Without a token, the feed shows pinned post links you add to the Instagram section, or a Follow card." })] },
      { title: "SEO", fields: [f("seo.title", "Default page title"), f("seo.description", "Meta description", "textarea"), f("seo.ogImage", "Social share image", "image"), f("seo.googleAnalyticsId", "Google Analytics ID (G-XXXX)")] },
    ],
  },
};

const PRESETS = [
  { n: "Sunrise (default)", c: { primary: "#f97316", secondary: "#0d9488", accent: "#db2777", highlight: "#7c3aed", background: "#fffaf5" } },
  { n: "Ocean", c: { primary: "#0284c7", secondary: "#10b981", accent: "#f43f5e", highlight: "#6366f1", background: "#f5fbff" } },
  { n: "Forest", c: { primary: "#16a34a", secondary: "#ca8a04", accent: "#ea580c", highlight: "#0f766e", background: "#f7fdf7" } },
  { n: "Royal", c: { primary: "#7c3aed", secondary: "#0ea5e9", accent: "#ec4899", highlight: "#f59e0b", background: "#faf8ff" } },
  { n: "Marigold", c: { primary: "#e11d48", secondary: "#f59e0b", accent: "#9333ea", highlight: "#0891b2", background: "#fff8f5" } },
];

const getP = (o: any, p: string) => p.split(".").reduce((a, k) => a?.[k], o);
const setP = (o: any, p: string, v: any) => { const c = structuredClone(o); const ks = p.split("."); let cur = c; ks.slice(0, -1).forEach((k) => (cur = cur[k] ??= {})); cur[ks.at(-1)!] = v; return c; };

export default function SettingsEditor({ tab }: { tab: string }) {
  const def = TABS[tab];
  const [s, setS] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [testTo, setTestTo] = useState("");

  useEffect(() => { fetch("/api/admin/settings").then((r) => r.json()).then(setS); }, []);
  // live theme preview inside the admin
  useEffect(() => {
    if (!s || tab !== "theme") return;
    const r = document.documentElement.style;
    const t = s.theme;
    r.setProperty("--c-primary", t.primary); r.setProperty("--c-secondary", t.secondary); r.setProperty("--c-accent", t.accent); r.setProperty("--c-highlight", t.highlight);
  }, [s, tab]);

  async function save() {
    setSaving(true); setMsg(null);
    const r = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
    const j = await r.json(); setSaving(false);
    if (!r.ok) return setMsg({ ok: false, t: j.error });
    setS(j); setMsg({ ok: true, t: "Saved ✓ — website updated" }); setTimeout(() => setMsg(null), 3000);
  }
  async function testMail() {
    await save();
    const r = await fetch("/api/admin/test-email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ to: testTo }) });
    const j = await r.json();
    setMsg({ ok: r.ok, t: r.ok ? "Test email sent ✓" : j.error });
  }

  if (!def) return <p>Unknown tab</p>;
  if (!s) return <div className="p-10 grid place-items-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center gap-3 mb-5 sticky top-14 z-20 bg-white/70 backdrop-blur-md border-b border-black/5 py-3 -mx-4 px-4 md:-mx-8 md:px-8">
        <div className="flex-1"><h1 className="text-2xl md:text-3xl">{def.title}</h1><p className="text-sm text-gray-500">{def.desc}</p></div>
        {msg && <span className={cx("text-sm font-medium", msg.ok ? "text-green-600" : "text-red-600")}>{msg.t}</span>}
        <button onClick={save} disabled={saving} className="btn btn-primary !py-2 text-sm">{saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save</button>
      </div>

      {tab === "email" && <EmailPreview />}

      {tab === "theme" && (
        <div className="bg-white rounded-2xl p-5 shadow-sm mb-5">
          <b className="text-sm">Quick palettes</b>
          <div className="flex flex-wrap gap-2 mt-3">
            {PRESETS.map((p) => (
              <button key={p.n} onClick={() => setS({ ...s, theme: { ...s.theme, ...p.c } })} className="flex items-center gap-2 px-3 py-2 rounded-xl border hover:shadow">
                <span className="flex -space-x-1">{Object.values(p.c).slice(0, 4).map((c) => <span key={c} className="w-5 h-5 rounded-full border-2 border-white" style={{ background: c }} />)}</span>
                <span className="text-sm">{p.n}</span>
              </button>
            ))}
            <button onClick={() => setS({ ...s, theme: { ...DEFAULT_SETTINGS.theme } })} className="flex items-center gap-1 px-3 py-2 rounded-xl border text-sm"><RotateCcw size={14} /> Reset design</button>
          </div>
          <div className="mt-5 rounded-2xl p-6 border" style={{ background: s.theme.background, color: s.theme.text, fontFamily: s.theme.bodyFont, borderRadius: s.theme.radius }}>
            <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(s.theme.headingFont)}:wght@700&family=${encodeURIComponent(s.theme.bodyFont)}&display=swap`} />
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: s.theme.primary }}>Live preview</div>
            <div style={{ fontFamily: s.theme.headingFont, fontSize: 28 * (Number(s.theme.headingScale) || 1), fontWeight: 800 }}>Building Resilient <span style={{ background: `linear-gradient(90deg, ${s.theme.primary}, ${s.theme.accent}, ${s.theme.highlight})`, WebkitBackgroundClip: "text", color: "transparent" }}>Communities</span></div>
            <p style={{ color: s.theme.muted, fontSize: Number(s.theme.baseFontSize) }}>This is how body text will look on your website.</p>
            <div className="flex gap-2 mt-4">
              <span className="inline-flex items-center gap-2 px-5 py-2.5 text-white font-semibold" style={{ background: s.theme.primary, borderRadius: s.theme.buttonStyle === "pill" ? 999 : s.theme.buttonStyle === "square" ? 6 : Number(s.theme.radius) * 0.6 }}><Heart size={15} fill="currentColor" /> Donate</span>
              <span className="inline-flex items-center px-5 py-2.5 text-white font-semibold" style={{ background: s.theme.secondary, borderRadius: s.theme.buttonStyle === "pill" ? 999 : s.theme.buttonStyle === "square" ? 6 : Number(s.theme.radius) * 0.6 }}>Volunteer</span>
              <span className="p-4 shadow" style={{ background: s.theme.surface, borderRadius: s.theme.radius }}>Card</span>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-5">
        {def.groups.map((g) => (
          <div key={g.title} className="bg-white rounded-2xl p-5 md:p-6 shadow-sm">
            <h2 className="text-lg mb-4">{g.title}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {g.fields.map((fl) => (
                <div key={fl.path} className={fl.half ? "" : "sm:col-span-2"}>
                  <label className="label">{fl.label}</label>
                  <FieldInput f={fl} value={getP(s, fl.path)} onChange={(v) => setS(setP(s, fl.path, fl.path === "payments.presetAmounts" ? (v as string[]).map(Number).filter(Boolean) : v))} />
                  {fl.help && <p className="text-xs text-gray-500 mt-1">{fl.help}</p>}
                </div>
              ))}
            </div>
          </div>
        ))}

        {tab === "email" && (
          <div className="bg-white rounded-2xl p-5 shadow-sm flex flex-wrap gap-2 items-center">
            <b className="text-sm mr-2">Send a test email</b>
            <input className="input !w-72" placeholder="you@example.com" value={testTo} onChange={(e) => setTestTo(e.target.value)} />
            <button onClick={testMail} disabled={!testTo} className="btn btn-secondary !py-2 text-sm"><Send size={15} /> Save & test</button>
          </div>
        )}

        {tab === "features" && (
          <div className="bg-white rounded-2xl p-5 shadow-sm flex flex-wrap gap-2 items-center">
            <b className="text-sm mr-2">Instagram connection</b>
            <button onClick={async () => { await save(); const r = await fetch("/api/admin/instagram-test", { method: "POST" }); const j = await r.json(); setMsg({ ok: r.ok, t: r.ok ? `Connected ✓ — ${j.count} posts found` : j.error }); }} className="btn btn-secondary !py-2 text-sm"><Send size={15} /> Save & test</button>
            <span className="text-xs text-gray-500">Add the "Instagram live feed" section to any page from Pages → page builder.</span>
          </div>
        )}

        {tab === "menu" && (
          <>
            <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm">
              <h2 className="text-lg mb-1">Main menu</h2>
              <p className="text-sm text-gray-500 mb-4">Items with sub-links become mega-menu dropdowns on desktop and accordions on mobile.</p>
              <MenuEditor value={s.menu} onChange={(v) => setS({ ...s, menu: v })} />
            </div>
            <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm">
              <h2 className="text-lg mb-1">Mobile app bottom bar</h2>
              <p className="text-sm text-gray-500 mb-4">5 tabs; the middle one is highlighted. Use <code>#menu</code> as link to open the full menu.</p>
              <div className="space-y-2">
                {(s.mobileNav || []).map((it: any, i: number) => (
                  <div key={i} className="grid grid-cols-3 gap-2">
                    <input className="input !py-2 text-sm" value={it.label} onChange={(e) => setS({ ...s, mobileNav: s.mobileNav.map((x: any, j: number) => j === i ? { ...x, label: e.target.value } : x) })} />
                    <input className="input !py-2 text-sm" value={it.href} onChange={(e) => setS({ ...s, mobileNav: s.mobileNav.map((x: any, j: number) => j === i ? { ...x, href: e.target.value } : x) })} />
                    <select className="input !py-2 text-sm" value={it.icon} onChange={(e) => setS({ ...s, mobileNav: s.mobileNav.map((x: any, j: number) => j === i ? { ...x, icon: e.target.value } : x) })}>{ICON_NAMES.map((n) => <option key={n}>{n}</option>)}</select>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "footer" && (
          <>
            <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm">
              <h2 className="text-lg mb-4">Link columns</h2>
              <div className="space-y-4">
                {(s.footer.columns || []).map((c: any, i: number) => (
                  <div key={i} className="border rounded-xl p-4">
                    <div className="flex gap-2 mb-3">
                      <input className="input !py-2" value={c.title} onChange={(e) => setS(setP(s, `footer.columns`, s.footer.columns.map((x: any, j: number) => j === i ? { ...x, title: e.target.value } : x)))} />
                      <button onClick={() => setS(setP(s, "footer.columns", s.footer.columns.filter((_: any, j: number) => j !== i)))} className="p-2 text-red-600"><Trash2 size={16} /></button>
                    </div>
                    <ObjectList value={c.links} template={{ label: "", href: "" }} onChange={(v) => setS(setP(s, "footer.columns", s.footer.columns.map((x: any, j: number) => j === i ? { ...x, links: v } : x)))} />
                  </div>
                ))}
                <button onClick={() => setS(setP(s, "footer.columns", [...(s.footer.columns || []), { title: "New column", links: [] }]))} className="btn btn-ghost !py-2 text-sm"><Plus size={15} /> Add column</button>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm">
              <h2 className="text-lg mb-4">Bottom links</h2>
              <ObjectList value={s.footer.bottomLinks} template={{ label: "", href: "" }} onChange={(v) => setS(setP(s, "footer.bottomLinks", v))} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function MenuEditor({ value, onChange }: { value: any[]; onChange: (v: any[]) => void }) {
  const v = value || [];
  const upd = (i: number, patch: any) => onChange(v.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, d: number) => { const n = [...v]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); onChange(n); };
  return (
    <div className="space-y-3">
      {v.map((m, i) => (
        <div key={i} className="border rounded-xl p-3">
          <div className="grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
            <input className="input !py-2 text-sm" placeholder="Label" value={m.label} onChange={(e) => upd(i, { label: e.target.value })} />
            <input className="input !py-2 text-sm" placeholder="/link" value={m.href} onChange={(e) => upd(i, { href: e.target.value })} />
            <div className="flex">
              <button disabled={i === 0} onClick={() => move(i, -1)} className="p-2 disabled:opacity-30"><ChevronUp size={16} /></button>
              <button disabled={i === v.length - 1} onClick={() => move(i, 1)} className="p-2 disabled:opacity-30"><ChevronDown size={16} /></button>
              <button onClick={() => onChange(v.filter((_, j) => j !== i))} className="p-2 text-red-600"><Trash2 size={16} /></button>
            </div>
          </div>
          <details className="mt-2" open={!!m.children?.length}>
            <summary className="text-xs font-semibold text-gray-500 cursor-pointer">Dropdown / mega-menu ({m.children?.length || 0} sub-links)</summary>
            <div className="mt-2 pl-3 border-l-2 space-y-2">
              <input className="input !py-2 text-sm" placeholder="Mega-menu description (optional)" value={m.description || ""} onChange={(e) => upd(i, { description: e.target.value })} />
              <ObjectList value={m.children || []} template={{ label: "", href: "" }} onChange={(c) => upd(i, { children: c })} />
            </div>
          </details>
        </div>
      ))}
      <button onClick={() => onChange([...v, { label: "New item", href: "/" }])} className="btn btn-ghost !py-2 text-sm"><Plus size={15} /> Add menu item</button>
    </div>
  );
}


const PREVIEWS: [string, string][] = [["donation", "Donation thank-you + receipt"], ["donationPending", "UPI / bank pending"], ["contact", "Contact auto-reply"], ["application", "Application received"], ["subscribe", "Newsletter welcome"], ["admin", "Admin alert"]];
function EmailPreview() {
  const [k, setK] = useState("donation");
  const [n, setN] = useState(0);
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm mb-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div><b>Email designs</b><p className="text-sm text-gray-500">Every email uses your logo, colours and fonts automatically. Edit the wording below, save, then refresh the preview.</p></div>
        <button onClick={() => setN((x) => x + 1)} className="btn btn-ghost !py-1.5 text-sm"><RotateCcw size={14} /> Refresh</button>
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
        {PREVIEWS.map(([key, label]) => <button key={key} onClick={() => setK(key)} className={cx("btn !py-1.5 text-sm whitespace-nowrap", k === key ? "btn-primary" : "btn-ghost")}>{label}</button>)}
      </div>
      <div className="mt-3 rounded-2xl overflow-hidden border border-black/10 bg-[#f5f1ee]">
        <iframe key={k + n} src={`/api/admin/email-preview?key=${k}&n=${n}`} title="Email preview" className="w-full h-[620px] bg-[#f5f1ee]" />
      </div>
      <a href={`/api/admin/email-preview?key=${k}`} target="_blank" className="text-sm text-[var(--c-primary)] mt-2 inline-block">Open full size ↗</a>
    </div>
  );
}
