import "server-only";
import { getBy } from "./db";
import { SYSTEM_MAP } from "./system-pages";

/** Load a CMS page by slug; falls back to the built-in default for system pages. */
export async function loadPage(slug: string) {
  const page = await getBy("pages", "slug", slug);
  if (page) return page.published ? page : null;
  const sys = SYSTEM_MAP[slug];
  return sys ? { ...sys, showBanner: sys.showBanner !== false, published: true } as any : null;
}

/** Sections appended under every detail page of a type (template-cause, template-post, …). */
export async function templateSections(kind: "cause" | "post" | "event" | "focus-area") {
  const p = await loadPage(`template-${kind}`);
  return (p?.sections || []) as any[];
}
