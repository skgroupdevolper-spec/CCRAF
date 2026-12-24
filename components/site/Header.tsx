"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X, Phone, Mail, Heart, ArrowRight, BellRing } from "lucide-react";
import { SocialIcon } from "../Social";
import type { PublicSettings } from "@/lib/settings";
import { cx } from "@/lib/utils";

type Item = { label: string; href: string; description?: string; children?: Item[] };

export default function Header({ s }: { s: PublicSettings }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState<number | null>(null);
  const [acc, setAcc] = useState<number | null>(null);
  const menu = (s.menu || []) as Item[];

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    const openMenu = () => setOpen(true);
    window.addEventListener("open-menu", openMenu);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("open-menu", openMenu); };
  }, []);
  useEffect(() => { setOpen(false); setMega(null); }, [path]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);

  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h.split("?")[0]));
  const socials = Object.entries(s.social || {}).filter(([, v]) => v);

  return (
    <>
      {s.header.showTopbar && (
        <div className="hidden md:block text-white text-[13px] bg-gradient-brand">
          <div className="container-x flex items-center justify-between h-9 gap-4">
            <div className="flex items-center gap-5 opacity-95">
              <a href={`tel:${String(s.contact.phone || "").replace(/[^\d+]/g, "")}`} className="flex items-center gap-1.5 hover:opacity-80"><Phone size={13} />{s.contact.phone}</a>
              <a href={`mailto:${s.contact.email}`} className="flex items-center gap-1.5 hover:opacity-80"><Mail size={13} />{s.contact.email}</a>
            </div>
            <div className="truncate font-medium">{s.header.topbarText}</div>
            <div className="flex items-center gap-3">
              {socials.map(([k, v]) => (
                <a key={k} href={v as string} target="_blank" rel="noreferrer" aria-label={k} className="hover:scale-110 transition"><SocialIcon name={k} size={14} /></a>
              ))}
            </div>
          </div>
        </div>
      )}
      <header
        className={cx("z-40 transition-all duration-300", s.header.sticky ? "sticky top-0" : "relative", scrolled ? "bg-surface/85 backdrop-blur-xl shadow-[0_8px_30px_-20px_rgba(0,0,0,.35)]" : "bg-surface/60 backdrop-blur-md")}
        onMouseLeave={() => setMega(null)}
      >
        <div className="container-x flex items-center justify-between h-16 md:h-[76px] gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            {s.general.logo ? (
              <span className={cx("inline-flex items-center", (s.general as any).logoBadge !== false && "rounded-2xl px-2.5 py-1.5 shadow-md")} style={(s.general as any).logoBadge !== false ? { background: "linear-gradient(120deg, var(--c-primary), var(--c-accent) 55%, var(--c-highlight))" } : undefined}>
                <img src={s.general.logo} alt={s.general.siteName} className="h-9 md:h-11 w-auto max-w-[130px] xl:max-w-[160px] object-contain" />
              </span>
            ) : null}
            {(s.general.showNameNextToLogo || !s.general.logo) && (
              <span className={cx("leading-tight", s.general.logo ? "hidden 2xl:inline" : "")}>
                <span className="block font-head font-extrabold text-lg md:text-xl text-gradient">{s.general.siteName}</span>
                <span className="hidden sm:block lg:hidden 2xl:block text-[10px] uppercase tracking-wider text-muted max-w-[190px] truncate">{s.general.fullName}</span>
              </span>
            )}
          </Link>

          <nav className="hidden xl:flex items-center gap-0.5 min-w-0">
            {menu.map((m, i) => (
              <div key={i} onMouseEnter={() => setMega(m.children?.length ? i : null)} className="relative">
                <Link
                  href={m.href}
                  className={cx("flex items-center gap-1 px-2.5 2xl:px-3 py-2 rounded-full text-[14.5px] 2xl:text-[15px] whitespace-nowrap font-semibold font-head transition", active(m.href) ? "text-primary bg-primary/10" : "hover:text-primary")}
                >
                  {m.label}
                  {m.children?.length ? <ChevronDown size={14} className={cx("transition", mega === i && "rotate-180")} /> : null}
                </Link>
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {s.header.showSubscribe && (
              <Link href="/updates" className="hidden md:inline-flex xl:hidden 2xl:inline-flex btn btn-ghost !px-3.5" aria-label="Updates"><BellRing size={18} /></Link>
            )}
            <Link href={s.header.ctaLink || "/donate"} className="btn btn-primary !py-2.5 !px-4 xl:!px-5 hidden sm:inline-flex"><Heart size={16} fill="currentColor" />{s.header.ctaText}</Link>
            <button onClick={() => setOpen(true)} className="xl:hidden p-2.5 rounded-full bg-primary/10 text-primary" aria-label="Open menu"><Menu size={22} /></button>
          </div>
        </div>

        {/* mega menu */}
        {mega !== null && menu[mega]?.children?.length ? (
          <div className="hidden xl:block absolute inset-x-0 top-full" onMouseEnter={() => setMega(mega)}>
            <div className="container-x">
              <div className="card mt-2 p-7 grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-8 page-enter">
                <div className="rounded-theme p-6 text-white bg-gradient-brand relative overflow-hidden">
                  <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/15 blob" />
                  <h3 className="text-2xl">{menu[mega].label}</h3>
                  <p className="mt-2 text-white/85 text-[15px]">{menu[mega].description || s.general.tagline}</p>
                  <Link href={menu[mega].href} className="mt-5 inline-flex items-center gap-2 font-semibold text-sm uppercase tracking-wider">Know more <ArrowRight size={16} /></Link>
                </div>
                <div className="grid grid-cols-2 gap-2 content-start">
                  {menu[mega].children!.map((c, j) => (
                    <Link key={j} href={c.href} className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl hover:bg-primary/8 transition">
                      <span className="font-semibold group-hover:text-primary">{c.label}</span>
                      <ArrowRight size={16} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition text-primary" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </header>

      {/* mobile drawer */}
      <div className={cx("fixed inset-0 z-[60] xl:hidden transition", open ? "visible" : "invisible")}>
        <div className={cx("absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <div className={cx("absolute inset-y-0 right-0 w-[88%] max-w-sm bg-surface shadow-2xl flex flex-col transition-transform duration-300", open ? "translate-x-0" : "translate-x-full")}>
          <div className="flex items-center justify-between p-4 border-b border-black/5">
            {s.general.logo ? (
              <span className="inline-flex items-center rounded-xl px-2 py-1 shadow-sm" style={{ background: "linear-gradient(120deg, var(--c-primary), var(--c-accent) 55%, var(--c-highlight))" }}><img src={s.general.logo} alt={s.general.siteName} className="h-8 w-auto max-w-[120px] object-contain" /></span>
            ) : <span className="font-head font-extrabold text-xl text-gradient">{s.general.siteName}</span>}
            <button onClick={() => setOpen(false)} className="p-2 rounded-full bg-black/5" aria-label="Close"><X size={20} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            {menu.map((m, i) => (
              <div key={i} className="border-b border-black/5 last:border-0">
                <div className="flex items-center">
                  <Link href={m.href} className={cx("flex-1 px-3 py-3.5 font-semibold font-head text-[17px]", active(m.href) && "text-primary")}>{m.label}</Link>
                  {m.children?.length ? (
                    <button onClick={() => setAcc(acc === i ? null : i)} className="p-3" aria-label="Expand"><ChevronDown size={18} className={cx("transition", acc === i && "rotate-180")} /></button>
                  ) : null}
                </div>
                {acc === i && m.children?.length ? (
                  <div className="pb-2 pl-3 page-enter">
                    {m.children.map((c, j) => (
                      <Link key={j} href={c.href} className="block px-3 py-2.5 text-[15px] text-muted rounded-lg active:bg-primary/10">{c.label}</Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <div className="p-4 border-t border-black/5 space-y-3 safe-bottom">
            <Link href="/donate" className="btn btn-primary w-full"><Heart size={16} fill="currentColor" /> Donate Now</Link>
            <div className="flex justify-center gap-4 text-muted">
              {socials.map(([k, v]) => <a key={k} href={v as string} target="_blank" rel="noreferrer" aria-label={k}><SocialIcon name={k} size={20} /></a>)}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
