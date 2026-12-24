import Link from "next/link";
import { MapPin, Phone, Mail, Clock, ArrowUp } from "lucide-react";
import { SocialIcon } from "../Social";
import NewsletterForm from "./NewsletterForm";
import type { PublicSettings } from "@/lib/settings";

export default function Footer({ s }: { s: PublicSettings }) {
  const f = s.footer;
  const socials = Object.entries(s.social || {}).filter(([, v]) => v);
  return (
    <footer className="relative mt-10 text-white/85 overflow-hidden" style={{ background: "linear-gradient(160deg, #1b1430, #111827 60%)" }}>
      <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full opacity-25 blur-3xl" style={{ background: "var(--c-primary)" }} />
      <div className="absolute -bottom-24 right-0 w-96 h-96 rounded-full opacity-20 blur-3xl" style={{ background: "var(--c-highlight)" }} />
      {f.showNewsletter && (
        <div className="container-x relative pt-14">
          <div className="rounded-theme p-6 md:p-10 bg-gradient-brand flex flex-col md:flex-row md:items-center justify-between gap-6 text-white">
            <div>
              <h3 className="text-2xl md:text-3xl">Join our newsletter</h3>
              <p className="text-white/85 mt-1">Field stories, new campaigns and impact reports — once a month.</p>
            </div>
            <NewsletterForm dark />
          </div>
        </div>
      )}
      <div className="container-x relative grid gap-10 md:grid-cols-12 py-14">
        <div className="md:col-span-4">
          <div className="flex items-center gap-3">
            {s.general.logo && <img src={s.general.logo} alt="" className="h-14 w-auto max-w-[180px] object-contain" />}
            <div>
              <div className="font-head font-extrabold text-2xl text-white">{s.general.siteName}</div>
              <div className="text-xs text-white/60">{s.general.fullName}</div>
            </div>
          </div>
          <p className="mt-5 text-[15px] leading-relaxed text-white/70">{f.about}</p>
          <div className="flex gap-2.5 mt-6">
            {socials.map(([k, v]) => (
              <a key={k} href={v as string} target="_blank" rel="noreferrer" aria-label={k} className="w-10 h-10 grid place-items-center rounded-full bg-white/10 hover:bg-primary transition"><SocialIcon name={k} /></a>
            ))}
          </div>
        </div>
        {(f.columns || []).map((c: any, i: number) => (
          <div key={i} className="md:col-span-2">
            <h4 className="text-white font-bold mb-4">{c.title}</h4>
            <ul className="space-y-2.5 text-[15px]">
              {(c.links || []).map((l: any, j: number) => (
                <li key={j}><Link href={l.href} className="hover:text-white hover:translate-x-1 inline-block transition">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <div className="md:col-span-2">
          <h4 className="text-white font-bold mb-4">Reach us</h4>
          <ul className="space-y-3 text-[14px]">
            <li className="flex gap-2"><MapPin size={16} className="shrink-0 mt-1 text-primary" />{s.contact.address}</li>
            <li className="flex gap-2"><Phone size={16} className="shrink-0 mt-0.5 text-primary" /><a href={`tel:${String(s.contact.phone || "").replace(/[^\d+]/g, "")}`}>{s.contact.phone}</a></li>
            <li className="flex gap-2"><Mail size={16} className="shrink-0 mt-0.5 text-primary" /><a href={`mailto:${s.contact.email}`}>{s.contact.email}</a></li>
            {s.contact.hours && <li className="flex gap-2"><Clock size={16} className="shrink-0 mt-0.5 text-primary" />{s.contact.hours}</li>}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x py-5 pb-24 lg:pb-5 flex flex-col md:flex-row items-center justify-between gap-3 text-[13px] text-white/60">
          <div>{(f.copyright || "").replace("{year}", String(new Date().getFullYear()))}</div>
          <div className="flex gap-5">
            {(f.bottomLinks || []).map((l: any, i: number) => <Link key={i} href={l.href} className="hover:text-white">{l.label}</Link>)}
            <a href="#top" className="flex items-center gap-1 hover:text-white"><ArrowUp size={14} /> Top</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
