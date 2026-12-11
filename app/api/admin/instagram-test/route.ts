import { NextResponse } from "next/server";
import { fetchInstagram } from "@/lib/instagram";
export async function POST() {
  const r = await fetchInstagram(true);
  if (r.source === "none") return NextResponse.json({ error: r.error || "No access token saved" }, { status: 400 });
  return NextResponse.json({ ok: true, count: r.posts.length });
}
