import type { MetadataRoute } from "next";
import { sql } from "@/lib/db";
import { SYSTEM_PAGES } from "@/lib/system-pages";

export const dynamic = "force-dynamic";
const BASE = (process.env.NEXT_PUBLIC_SITE_URL || "https://ccraf.com").replace(/\/$/, "");

// All public pages for search engines: CMS pages plus blog posts, causes, events and focus areas.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const urls = new Map<string, Date>();
  const add = (p: string, d?: unknown) => urls.set(BASE + p, d ? new Date(String(d)) : now);
  const rows = async (q: string) => { try { return await sql(q); } catch { return []; } };
  const hidden = new Set(["template-cause", "template-post", "template-event", "template-focus-area"]);
  for (const p of SYSTEM_PAGES) if (!hidden.has(p.slug)) add(p.slug === "home" ? "/" : "/" + p.slug);
  for (const r of await rows(`SELECT slug, updatedAt FROM pages WHERE published = 1`)) if (r.slug && !hidden.has(String(r.slug))) add(r.slug === "home" ? "/" : "/" + r.slug, r.updatedAt);
  for (const r of await rows(`SELECT slug, updatedAt FROM posts WHERE published = 1`)) add("/blog/" + r.slug, r.updatedAt);
  for (const r of await rows(`SELECT slug, updatedAt FROM campaigns`)) add("/causes/" + r.slug, r.updatedAt);
  for (const r of await rows(`SELECT slug, updatedAt FROM events WHERE published = 1`)) add("/events/" + r.slug, r.updatedAt);
  for (const r of await rows(`SELECT slug, updatedAt FROM programs WHERE published = 1`)) add("/focus-areas/" + r.slug, r.updatedAt);
  return [...urls].map(([url, lastModified]) => ({ url, lastModified: isNaN(+lastModified) ? now : lastModified, priority: url === BASE + "/" ? 1 : 0.7 }));
}
