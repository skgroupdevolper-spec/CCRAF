import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import MobileNav from "@/components/site/MobileNav";
import LiveLayer from "@/components/site/LiveLayer";
import Lightbox from "@/components/site/Lightbox";
import Link from "next/link";
import { ScrollProgress, BackToTop } from "@/components/site/Fx";
import { getSettings, publicSettings } from "@/lib/settings";
import { activeAnnouncements } from "@/lib/queries";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const full = await getSettings();
  const s = publicSettings(full);
  const anns = await activeAnnouncements();
  const tickers = anns.filter((a) => a.display === "ticker");
  const banners = anns.filter((a) => a.display === "banner");
  return (
    <div id="top" className="min-h-screen flex flex-col">
      {banners.map((b) => (
        <Link key={b.id} href={b.ctaUrl || "#"} className="block text-center text-white text-sm font-semibold py-2.5 px-4 no-print" style={{ background: b.color || "var(--c-primary)" }}>
          {b.title} {b.ctaText ? <u className="ml-2">{b.ctaText} →</u> : null}
        </Link>
      ))}
      {tickers.length > 0 && (
        <div className="overflow-hidden text-white text-[13px] font-semibold py-2 no-print" style={{ background: tickers[0].color || "var(--c-secondary)" }}>
          <div className="flex whitespace-nowrap marquee w-max">
            {[0, 1].map((k) => (
              <div key={k} className="flex">
                {Array.from({ length: 3 }).flatMap((_, r) => tickers.map((t) => (
                  <Link key={`${k}-${r}-${t.id}`} href={t.ctaUrl || "#"} className="px-8 hover:underline">✦ {t.title}</Link>
                )))}
              </div>
            ))}
          </div>
        </div>
      )}
      <ScrollProgress />
      <Header s={s} />
      <main className="flex-1 page-enter">{children}</main>
      <Footer s={s} />
      <BackToTop />
      <MobileNav items={s.mobileNav as any} />
      <Lightbox />
      <LiveLayer
        announcements={anns.filter((a) => a.display === "popup" || a.display === "toast") as any}
        whatsapp={s.features.whatsappButton ? s.contact.whatsapp : undefined}
        liveToasts={!!s.features.liveDonationToasts}
        pwa={!!s.features.pwa}
      />
    </div>
  );
}
