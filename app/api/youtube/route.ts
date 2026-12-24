import { fetchYouTube } from "@/lib/youtube";
export const dynamic = "force-dynamic";
export async function GET() {
  const r = await fetchYouTube(15);
  return Response.json(r, { headers: { "Cache-Control": "public, max-age=300" } });
}
