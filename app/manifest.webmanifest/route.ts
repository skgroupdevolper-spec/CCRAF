import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";
export async function GET() {
  const s = await getSettings();
  return Response.json({
    name: s.general.fullName, short_name: s.general.siteName, description: s.seo.description,
    start_url: "/", scope: "/", display: "standalone", orientation: "portrait",
    background_color: s.theme.background, theme_color: s.theme.primary,
    icons: s.general.appIcon
      ? [{ src: s.general.appIcon, sizes: "512x512", type: "image/png", purpose: "any" }, { src: s.general.appIcon, sizes: "192x192", type: "image/png", purpose: "any" }]
      : [
        { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
        { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
      ],
    shortcuts: [
      { name: "Donate", url: "/donate", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Causes", url: "/causes" },
      { name: "Updates", url: "/updates" },
    ],
  }, { headers: { "Content-Type": "application/manifest+json" } });
}
