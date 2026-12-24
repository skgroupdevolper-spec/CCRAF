import "server-only";
import { getSettings } from "./settings";

// Latest videos from the YouTube channel's public RSS feed (no API key needed), cached for 30 minutes.
export type YtVideo = { id: string; title: string; published: string; description?: string; short?: boolean };
export const DEFAULT_CHANNEL = "UCjycjvL9VVV6qJl3yTS-_3w"; // @centreforcraf
const g = globalThis as unknown as { __yt?: Record<string, { at: number; videos: YtVideo[] }> };
const dec = (s: string) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
export const ytId = (u: string) => (u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1] || (/^[\w-]{11}$/.test(u.trim()) ? u.trim() : "");

async function resolveChannel(input: string): Promise<string> {
  if (/^UC[\w-]{22}$/.test(input)) return input;
  const m = input.match(/channel\/(UC[\w-]{22})/);
  if (m) return m[1];
  if (!input) return DEFAULT_CHANNEL;
  try {
    const url = input.startsWith("http") ? input : `https://www.youtube.com/${input.startsWith("@") ? input : "@" + input}`;
    const h = await (await fetch(url, { headers: { "Accept-Language": "en" }, cache: "no-store", signal: AbortSignal.timeout(6000) })).text();
    return (h.match(/"channelId":"(UC[\w-]{22})"/) || h.match(/channel\/(UC[\w-]{22})/) || [])[1] || DEFAULT_CHANNEL;
  } catch { return DEFAULT_CHANNEL; }
}

export async function fetchYouTube(limit = 15): Promise<{ videos: YtVideo[]; channelUrl: string; channelId: string }> {
  const s: any = await getSettings();
  const cfg = s.youtube || {};
  const channelUrl = s.social?.youtube || "https://www.youtube.com/@centreforcraf";
  const channelId = await resolveChannel(cfg.channelId || channelUrl);
  const extra: YtVideo[] = ((cfg.videos || []) as string[]).map((u) => ({ id: ytId(u), title: "", published: "", short: /shorts\//.test(u) })).filter((v) => v.id);
  g.__yt ||= {};
  const hit = g.__yt[channelId];
  let videos: YtVideo[] = hit && Date.now() - hit.at < 30 * 60_000 ? hit.videos : [];
  if (!videos.length) {
    try {
      const xml = await (await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, { cache: "no-store", signal: AbortSignal.timeout(6000) })).text();
      videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
        id: (e.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1] || "",
        title: dec((e.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || ""),
        published: (e.match(/<published>([^<]+)<\/published>/) || [])[1] || "",
        description: dec((e.match(/<media:description>([\s\S]*?)<\/media:description>/) || [])[1] || "").slice(0, 220),
        short: /youtube\.com\/shorts\//.test((e.match(/<link rel="alternate" href="([^"]+)"/) || [])[1] || ""),
      })).filter((v) => v.id);
      if (videos.length) g.__yt[channelId] = { at: Date.now(), videos };
      else if (hit) videos = hit.videos; // keep the last good list
    } catch { if (hit) videos = hit.videos; }
  }
  const seen = new Set<string>();
  const all = [...extra, ...videos].filter((v) => (seen.has(v.id) ? false : (seen.add(v.id), true)));
  return { videos: all.slice(0, limit), channelUrl, channelId };
}
