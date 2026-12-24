import { NextResponse } from "next/server";
import { fetchInstagram } from "@/lib/instagram";
export const dynamic = "force-dynamic";
export async function GET() {
  const { posts, source } = await fetchInstagram();
  return NextResponse.json({ source, posts: posts.map((p) => ({ id: p.id, caption: (p.caption || "").slice(0, 300), type: p.media_type, image: p.media_type === "VIDEO" ? p.thumbnail_url || p.media_url : p.media_url, video: p.media_type === "VIDEO" ? p.media_url : undefined, link: p.permalink, at: p.timestamp })) }, { headers: { "Cache-Control": "public, max-age=60" } });
}
