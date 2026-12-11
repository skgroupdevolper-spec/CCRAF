import "server-only";
import { db } from "./db";
import { DEFAULT_SETTINGS, type Settings } from "./defaults";

function isObj(v: unknown): v is Record<string, any> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

export function deepMerge<T>(base: T, over: any): T {
  if (!isObj(base) || !isObj(over)) return (over === undefined ? base : over) as T;
  const out: any = { ...base };
  for (const k of Object.keys(over)) out[k] = isObj((base as any)[k]) ? deepMerge((base as any)[k], over[k]) : over[k];
  return out;
}

export async function getSettings(): Promise<Settings> {
  const c = await db();
  const res = await c.execute(`SELECT value FROM settings WHERE key = 'site'`);
  let stored: any = {};
  try { stored = res.rows[0] ? JSON.parse(String((res.rows[0] as any).value)) : {}; } catch {}
  const s = deepMerge(DEFAULT_SETTINGS, stored);
  // env fallbacks for secrets
  const rp = s.payments.razorpay;
  rp.keyId ||= process.env.RAZORPAY_KEY_ID || "";
  rp.keySecret ||= process.env.RAZORPAY_KEY_SECRET || "";
  rp.webhookSecret ||= process.env.RAZORPAY_WEBHOOK_SECRET || "";
  const sm = s.email.smtp;
  sm.host ||= process.env.SMTP_HOST || "";
  sm.user ||= process.env.SMTP_USER || "";
  sm.pass ||= process.env.SMTP_PASS || "";
  s.instagram.accessToken ||= process.env.INSTAGRAM_ACCESS_TOKEN || "";
  if (process.env.SMTP_PORT && !stored?.email?.smtp?.port) sm.port = Number(process.env.SMTP_PORT);
  return s;
}

export const SECRET_MASK = "••••••••";

/** Settings safe to send to the browser (admin): secrets are masked. */
export function maskSecrets(s: Settings): Settings {
  const c = structuredClone(s);
  if (c.payments.razorpay.keySecret) c.payments.razorpay.keySecret = SECRET_MASK;
  if (c.payments.razorpay.webhookSecret) c.payments.razorpay.webhookSecret = SECRET_MASK;
  if (c.email.smtp.pass) c.email.smtp.pass = SECRET_MASK;
  if (c.instagram.accessToken) c.instagram.accessToken = SECRET_MASK;
  return c;
}

/** Settings for public pages: no secrets, no SMTP at all. */
export function publicSettings(s: Settings) {
  const { email, payments, instagram, ...rest } = s;
  return {
    ...rest,
    instagram: { handle: instagram.handle },
    payments: {
      currency: payments.currency, minAmount: payments.minAmount, presetAmounts: payments.presetAmounts,
      demoMode: payments.demoMode, thankYouMessage: payments.thankYouMessage,
      razorpay: { enabled: payments.razorpay.enabled && (!!payments.razorpay.keyId || payments.demoMode), keyId: payments.razorpay.keyId },
      upi: payments.upi, bank: payments.bank, org: { reg80G: payments.org.reg80G, pan: payments.org.pan },
    },
  };
}
export type PublicSettings = ReturnType<typeof publicSettings>;

export async function saveSettings(patch: any) {
  const current = await getSettings();
  // keep existing secrets when the admin sends back the mask
  const keep = (p: string[], v: any) => {
    if (v === SECRET_MASK) {
      let cur: any = current;
      for (const k of p) cur = cur?.[k];
      return cur;
    }
    return v;
  };
  if (patch?.payments?.razorpay) {
    patch.payments.razorpay.keySecret = keep(["payments", "razorpay", "keySecret"], patch.payments.razorpay.keySecret);
    patch.payments.razorpay.webhookSecret = keep(["payments", "razorpay", "webhookSecret"], patch.payments.razorpay.webhookSecret);
  }
  if (patch?.email?.smtp) patch.email.smtp.pass = keep(["email", "smtp", "pass"], patch.email.smtp.pass);
  if (patch?.instagram) patch.instagram.accessToken = keep(["instagram", "accessToken"], patch.instagram.accessToken);
  const next = deepMerge(current, patch);
  const c = await db();
  await c.execute({
    sql: `INSERT INTO settings (key, value, updatedAt) VALUES ('site', ?, datetime('now'))
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updatedAt = excluded.updatedAt`,
    args: [JSON.stringify(next)],
  });
  return next;
}
