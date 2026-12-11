import "server-only";
import { RESOURCE_MAP } from "./resources";
import { hashPassword, type Session } from "./auth";
import { markPaid } from "./payments";
import { notify } from "./notify";
import { all, getRaw } from "./db";
import { sendMail } from "./mail";
import { slugify } from "./utils";

export const ADMIN_ONLY = ["users", "settings"];

export function canAccess(s: Session | null, resource: string) {
  if (!s) return false;
  if (!RESOURCE_MAP[resource]) return false;
  if (ADMIN_ONLY.includes(resource) && s.role !== "admin") return false;
  return true;
}

export async function beforeSave(resource: string, data: any, existing?: any) {
  const r = RESOURCE_MAP[resource];
  for (const f of r.fields) {
    if (f.type === "slug" && f.name in data || (f.type === "slug" && !existing)) {
      data[f.name] = slugify(data[f.name] || data[f.from || "title"] || "");
      if (!data[f.name]) data[f.name] = String(Date.now());
    }
    if (f.readOnly && existing) delete data[f.name];
  }
  if (resource === "users") {
    if (data.email) data.email = String(data.email).toLowerCase().trim();
    if (data.password) data.passwordHash = await hashPassword(String(data.password));
    else if (!existing) throw new Error("Password is required for new users");
    if (data.email) {
      const dup = await getRaw("users", "email", data.email);
      if (dup && (!existing || Number(dup.id) !== Number(existing.id))) throw new Error("A user with this email already exists");
    }
    delete data.password;
  }
  if (resource === "applications" && (data.published === true || data.published === "true") && !existing?.published) data.status = "accepted";
  if (resource === "donations") {
    // status transitions to "paid" go through markPaid() after save so receipts are issued
    if (data.status === "paid" && existing?.status !== "paid") { data.__markPaid = true; data.status = existing?.status || "pending"; }
    if (!existing && !data.token) data.token = (await import("./payments")).newToken();
  }
  return data;
}

export async function afterSave(resource: string, row: any, data: any, isNew: boolean) {
  if (resource === "donations" && data.__markPaid) return markPaid(row.id);
  if (isNew && row.published !== false) {
    const map: Record<string, [string, (r: any) => string]> = {
      posts: ["New story", (r) => `/blog/${r.slug}`],
      campaigns: ["New cause", (r) => `/causes/${r.slug}`],
      events: ["New event", (r) => `/events/${r.slug}`],
      publications: ["New publication", () => `/publications`],
      jobs: ["New opening", () => `/careers`],
    };
    if (map[resource]) await notify({ audience: "public", kind: "info", title: `${map[resource][0]}: ${row.title}`, body: row.summary || row.excerpt || "", link: map[resource][1](row) });
  }
  if (resource === "announcements" && row.active) {
    if (row.pushNow) await notify({ audience: "public", kind: "announcement", title: row.title, body: row.message, link: row.ctaUrl, extra: { announcement: row } });
    if (data.emailSubscribers === true || data.emailSubscribers === "true") {
      const subs = await all("subscribers", { active: true }, "id ASC", 5000);
      const html = `${row.image ? `<img src="${row.image}" style="max-width:100%;border-radius:12px">` : ""}<h2>${row.title}</h2><p>${row.message || ""}</p>${row.ctaUrl ? `<p><a href="{{siteUrl}}${row.ctaUrl.startsWith("/") ? row.ctaUrl : ""}" style="background:${row.color};color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none">${row.ctaText || "Learn more"}</a></p>` : ""}`;
      (async () => { for (const s of subs) await sendMail({ to: s.email, subject: row.title, html }); })();
    }
  }
  return row;
}
