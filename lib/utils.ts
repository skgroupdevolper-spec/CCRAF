export const slugify = (s: string) =>
  (s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\/]+/g, "-").replace(/(^-|-$)/g, "");

export const inr = (n: number | string | null | undefined) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export const fmtDate = (d?: string | null) => {
  if (!d) return "";
  const t = new Date(d.length <= 10 ? d + "T00:00:00" : d.replace(" ", "T") + (d.includes("Z") || d.includes("+") ? "" : "Z"));
  return isNaN(+t) ? d : t.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

export const timeAgo = (d?: string | null) => {
  if (!d) return "";
  const t = new Date(d.includes("T") ? d : d.replace(" ", "T") + "Z").getTime();
  const s = Math.max(1, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

export const stripHtml = (h?: string) => (h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

/** Remove scripts / inline handlers from admin-authored HTML. */
export const safeHtml = (h?: string) =>
  (h || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "")
    // sharp images inside articles: WordPress thumbnails → original files
    .replace(/(https?:\/\/(?:www\.)?ccraf\.com\/wp-content\/uploads\/[^"'\s)]+?)-\d{2,4}x\d{2,4}(\.(?:jpe?g|png|webp))/gi, "$1$2")
    .replace(/\s(?:srcset|sizes)\s*=\s*("[^"]*"|'[^']*')/gi, "")
    .replace(/<img\b(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');

export function youtubeEmbed(url?: string) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

export const fill = (tpl: string, vars: Record<string, any>) =>
  (tpl || "").replace(/\{\{(\w+)\}\}/g, (_, k) => (vars[k] ?? "").toString());

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}
