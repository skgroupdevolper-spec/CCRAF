import "./globals.css";
import type { Metadata, Viewport } from "next";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title: { default: s.seo.title, template: `%s | ${s.general.siteName}` },
    description: s.seo.description,
    manifest: "/manifest.webmanifest",
    icons: { icon: s.general.favicon || "/icons/icon-192.png", apple: s.general.appIcon || s.general.favicon || "/icons/icon-192.png" },
    openGraph: { title: s.seo.title, description: s.seo.description, images: s.seo.ogImage ? [s.seo.ogImage] : [], siteName: s.general.fullName, type: "website" },
    appleWebApp: { capable: true, title: s.general.siteName, statusBarStyle: "default" },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  return { themeColor: s.theme.primary, width: "device-width", initialScale: 1, viewportFit: "cover" };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const t = s.theme;
  const fonts = Array.from(new Set([t.headingFont, t.bodyFont])).filter(Boolean);
  const fontHref = `https://fonts.googleapis.com/css2?${fonts.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@400;500;600;700;800`).join("&")}&display=swap`;
  const css = `:root{--c-primary:${t.primary};--c-secondary:${t.secondary};--c-accent:${t.accent};--c-highlight:${t.highlight};--c-bg:${t.background};--c-surface:${t.surface};--c-text:${t.text};--c-muted:${t.muted};--f-head:"${t.headingFont}";--f-body:"${t.bodyFont}";--fs-base:${Number(t.baseFontSize) || 17}px;--radius:${Number(t.radius) ?? 20}px;--h-scale:${Number(t.headingScale) || 1};--btn-radius:${t.buttonStyle === "pill" ? "999px" : t.buttonStyle === "square" ? "6px" : "calc(var(--radius) * .6)"}}${t.customCss || ""}`;
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={fontHref} />
        <style id="theme-vars" dangerouslySetInnerHTML={{ __html: css }} />
        {s.seo.googleAnalyticsId ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${s.seo.googleAnalyticsId}`} />
            <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${s.seo.googleAnalyticsId}');` }} />
          </>
        ) : null}
      </head>
      <body className={t.animations ? "anim-on" : ""}>{children}</body>
    </html>
  );
}
