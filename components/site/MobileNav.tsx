"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "../Icon";
import { cx } from "@/lib/utils";

export default function MobileNav({ items }: { items: { label: string; href: string; icon: string }[] }) {
  const path = usePathname();
  const [badge, setBadge] = useState(0);
  useEffect(() => {
    const upd = (e: any) => setBadge((b) => (typeof e.detail === "number" ? e.detail : b + 1));
    window.addEventListener("updates-badge", upd);
    return () => window.removeEventListener("updates-badge", upd);
  }, []);
  useEffect(() => { if (path === "/updates") setBadge(0); }, [path]);
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 no-print">
      <div className="mx-3 mb-3 rounded-[26px] bg-surface/90 backdrop-blur-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,.35)] border border-black/5 safe-bottom">
        <div className="grid grid-cols-5 h-[66px] items-center">
          {items.slice(0, 5).map((it, i) => {
            const isCenter = i === 2;
            const isActive = it.href === "/" ? path === "/" : it.href !== "#menu" && path.startsWith(it.href);
            const inner = isCenter ? (
              <span className="flex flex-col items-center -mt-7">
                <span className="w-14 h-14 rounded-full grid place-items-center text-white bg-gradient-brand shadow-lg pulse-ring"><Icon name={it.icon} size={24} /></span>
                <span className="text-[11px] font-bold mt-1 text-primary">{it.label}</span>
              </span>
            ) : (
              <span className={cx("relative flex flex-col items-center gap-0.5 transition", isActive ? "text-primary" : "text-muted")}>
                <span className={cx("px-4 py-1 rounded-full transition", isActive && "bg-primary/12")}><Icon name={it.icon} size={21} /></span>
                <span className="text-[11px] font-semibold">{it.label}</span>
                {it.href === "/updates" && badge > 0 && <span className="absolute -top-1 right-3 min-w-4 h-4 px-1 rounded-full bg-accent text-white text-[10px] grid place-items-center">{badge}</span>}
              </span>
            );
            return it.href === "#menu" ? (
              <button key={i} onClick={() => window.dispatchEvent(new Event("open-menu"))} className="grid place-items-center active:scale-95 transition">{inner}</button>
            ) : (
              <Link key={i} href={it.href} className="grid place-items-center active:scale-95 transition">{inner}</Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
