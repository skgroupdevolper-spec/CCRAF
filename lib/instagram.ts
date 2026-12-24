import "server-only";
import { getSettings, saveSettings } from "./settings";

// Live Instagram feed via the official Instagram API (Instagram Login / Graph API).
// Admin pastes a long-lived access token in Admin → Settings → Features & SEO → Instagram.
// Tokens last 60 days; we refresh automatically every ~20 days so the feed never stops.

export type IgPost = { id: string; caption?: string; media_type: string; media_url?: string; thumbnail_url?: string; permalink: string; timestamp: string };

const g = globalThis as unknown as { __ig?: { at: number; posts: IgPost[]; token: string } };

async function maybeRefresh(token: string, refreshedAt: string) {
  const age = Date.now() - (refreshedAt ? new Date(refreshedAt).getTime() : 0);
  if (age < 20 * 864e5) return token;
  try {
    const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
    const j = await r.json();
    if (r.ok && j.access_token) {
      await saveSettings({ instagram: { accessToken: j.access_token, refreshedAt: new Date().toISOString() } });
      return j.access_token as string;
    }
  } catch {}
  return token;
}

export async function fetchInstagram(force = false): Promise<{ posts: IgPost[]; source: "api" | "none"; error?: string }> {
  const s = await getSettings();
  let token = s.instagram.accessToken;
  if (!token) return { posts: [], source: "none" };
  const ttl = Math.max(1, Number(s.instagram.cacheMinutes) || 10) * 60_000;
  if (!force && g.__ig && g.__ig.token === token && Date.now() - g.__ig.at < ttl) return { posts: g.__ig.posts, source: "api" };
  token = await maybeRefresh(token, s.instagram.refreshedAt);
  try {
    const r = await fetch(`https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=24&access_token=${encodeURIComponent(token)}`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
    const j = await r.json();
    if (!r.ok) throw new Error(j?.error?.message || "Instagram API error");
    const posts = (j.data || []) as IgPost[];
    g.__ig = { at: Date.now(), posts, token };
    return { posts, source: "api" };
  } catch (e: any) {
    if (g.__ig?.posts?.length) return { posts: g.__ig.posts, source: "api", error: e.message }; // serve stale on error
    return { posts: [], source: "none", error: e.message };
  }
}
