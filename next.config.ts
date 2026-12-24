import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hostinger's build sandbox blocks loopback TCP between Turbopack and its loader workers
  experimental: { turbopackPluginRuntimeStrategy: "workerThreads" },
  devIndicators: false,
  // files pdf.js loads at runtime (worker, fonts, character maps, canvas binary) must ship with the server build
  outputFileTracingIncludes: {
    "/api/pdf-cover": [
      "./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
      "./node_modules/pdfjs-dist/standard_fonts/**",
      "./node_modules/pdfjs-dist/cmaps/**",
      "./node_modules/@napi-rs/canvas*/**",
    ],
  },
  serverExternalPackages: ["@libsql/client", "libsql", "nodemailer", "bcryptjs", "pdfjs-dist", "@napi-rs/canvas"],
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }], formats: ["image/webp"], minimumCacheTTL: 60 * 60 * 24 * 30, deviceSizes: [640, 828, 1200, 1920], imageSizes: [96, 256, 384] },
  // Old ccraf.com (WordPress) URLs → new pages, so existing links & Google results keep working
  async redirects() {
    const r = (source: string, destination: string) => ({ source, destination, permanent: true });
    return [
      r("/about-ccraf", "/about-us"), r("/team", "/our-team"), r("/certification-2", "/certification"),
      r("/our-focus-areas", "/focus-areas"), r("/focus-area/:slug", "/focus-areas/:slug"),
      r("/support-a-cause", "/causes"), r("/product/:slug", "/donate"), r("/events-projects", "/events"), r("/project/:slug", "/events"),
      r("/our-stories", "/testimonials"), r("/career", "/careers"), r("/contact-us", "/contact"), r("/our-partner", "/partners"),
      r("/transparency-policies", "/transparency"),
      r("/advocacy-training-research", "/blog/advocacy-training-research"), r("/community-resilience-livelihoods", "/blog/community-resilience-livelihoods"),
      r("/youth-life-skills-education", "/blog/youth-life-skills-education"), r("/womens-empowerment-gender-justice", "/blog/womens-empowerment-gender-justice"),
      r("/mental-health-psychosocial-support", "/blog/mental-health-psychosocial-support"),
    ];
  },
  async headers() {
    return [
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }, { key: "Service-Worker-Allowed", value: "/" }] },
    ];
  },
};
export default nextConfig;
