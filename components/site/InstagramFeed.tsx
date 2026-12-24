"use client";
import { useEffect, useState } from "react";
import { Play, Heart, ExternalLink } from "lucide-react";
import { SocialIcon } from "../Social";
import MediaShowcase from "./MediaShowcase";

type P = { id: string; caption?: string; type: string; image?: string; video?: string; link: string; at: string };

function code(url: string) {
  const m = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/);
  return m ? { kind: m[1], id: m[2] } : null;
}

export default function InstagramFeed({ handle, profileUrl, limit, pinned }: { handle: string; profileUrl: string; limit: number; pinned: string[] }) {
  const [posts, setPosts] = useState<P[] | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => fetch("/api/instagram").then((r) => r.json()).then((j) => alive && setPosts(j.posts || [])).catch(() => alive && setPosts([]));
    load();
    const t = setInterval(load, 5 * 60_000); // live: re-check every 5 minutes
    return () => { alive = false; clearInterval(t); };
  }, []);

  const follow = (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 card p-4 text-ink">
      <div className="flex items-center gap-3">
        <span className="w-12 h-12 rounded-full grid place-items-center text-white" style={{ background: "linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)" }}><SocialIcon name="instagram" size={24} /></span>
        <div><b className="block">@{handle || "instagram"}</b><span className="text-sm text-muted flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Live from Instagram</span></div>
      </div>
      {profileUrl && <a href={profileUrl} target="_blank" rel="noreferrer" className="btn text-white" style={{ background: "linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)" }}>Follow us</a>}
    </div>
  );

  // 1) Live API posts → big viewer + thumbnails + arrows
  if (posts && posts.length)
    return (
      <div>
        {follow}
        <MediaShowcase brand="instagram" accent="#ee2a7b" openLabel="Open on Instagram"
          items={posts.slice(0, Math.max(limit, 12)).map((p) => ({ key: p.id, kind: "ig-media" as const, title: p.caption?.slice(0, 160), date: p.at, thumb: p.image, url: p.type === "VIDEO" && p.video ? p.video : p.image || "", isVideo: p.type === "VIDEO" && !!p.video, link: p.link }))} />
      </div>
    );

  // 2) Pinned posts / reels (no token needed) → same viewer using Instagram's embed
  const embeds = pinned.map(code).filter(Boolean) as { kind: string; id: string }[];
  if (posts && embeds.length)
    return (
      <div>
        {follow}
        <MediaShowcase brand="instagram" accent="#ee2a7b" openLabel="Open on Instagram"
          items={embeds.map((e, k) => ({ key: e.id, kind: "ig-embed" as const, title: e.kind === "reel" ? `Reel ${k + 1}` : `Post ${k + 1}`, url: `${e.kind}/${e.id}`, isVideo: e.kind === "reel", link: `https://www.instagram.com/${e.kind}/${e.id}/` }))} />
      </div>
    );

  // 3) Profile card fallback
  return (
    <div>
      {follow}
      <a href={profileUrl} target="_blank" rel="noreferrer" className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className="aspect-square rounded-2xl grid place-items-center text-white/90 hover:scale-[1.03] transition" style={{ background: `linear-gradient(${45 + i * 30}deg,#f9ce34,#ee2a7b,#6228d7)`, opacity: posts === null ? 0.5 : 1 }}>
            {i === 0 ? <SocialIcon name="instagram" size={30} /> : <ExternalLink size={20} />}
          </span>
        ))}
      </a>
    </div>
  );
}
