"use client";
import { useEffect, useState } from "react";
import { Play, Heart, ExternalLink } from "lucide-react";
import { SocialIcon } from "../Social";

type P = { id: string; caption?: string; type: string; image?: string; link: string; at: string };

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

  // 1) Live API posts
  if (posts && posts.length)
    return (
      <div>
        {follow}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {posts.slice(0, limit).map((p) => (
            <a key={p.id} href={p.link} target="_blank" rel="noreferrer" className="group relative aspect-square rounded-2xl overflow-hidden bg-soft">
              {p.image && <img src={p.image} alt={p.caption?.slice(0, 80) || "Instagram post"} loading="lazy" className="w-full h-full object-contain bg-black/5 group-hover:scale-105 transition duration-500" />}
              {p.type === "VIDEO" && <Play className="absolute top-3 right-3 text-white drop-shadow" size={22} fill="currentColor" />}
              <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition p-3 flex flex-col justify-end text-white text-xs">
                <span className="line-clamp-3">{p.caption}</span>
                <span className="mt-2 flex items-center gap-1 font-semibold"><Heart size={13} /> View on Instagram</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    );

  // 2) Pinned post embeds (no token needed)
  const embeds = pinned.map(code).filter(Boolean) as { kind: string; id: string }[];
  if (posts && embeds.length)
    return (
      <div>
        {follow}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {embeds.slice(0, limit).map((e) => (
            <iframe key={e.id} src={`https://www.instagram.com/${e.kind}/${e.id}/embed/`} className="w-full h-[560px] rounded-2xl bg-white border-0" loading="lazy" title="Instagram post" />
          ))}
        </div>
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
