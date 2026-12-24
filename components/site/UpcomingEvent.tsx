"use client";
// Highlighted "Upcoming event" promotion for the home page: animated badge, live countdown,
// the event's promo banner shown whole (own shape, never cropped), and register / details buttons.
import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Clock, ArrowRight, Ticket, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "@/lib/utils";

export type PromoEvent = { id: number | string; slug: string; title: string; date?: string; time?: string; location?: string; summary?: string; tagline?: string; banner?: string; registrationUrl?: string };

function parseWhen(date?: string, time?: string) {
  if (!date) return null;
  const d = new Date(date.length <= 10 ? date + "T00:00:00" : date);
  if (isNaN(+d)) return null;
  const m = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i.exec(time || "");
  if (m) { let h = Number(m[1]) % 12; if (/pm/i.test(m[3] || "")) h += 12; if (!m[3] && Number(m[1]) >= 12) h = Number(m[1]); d.setHours(h, Number(m[2] || 0), 0, 0); }
  else d.setHours(10, 0, 0, 0);
  return d;
}

function Countdown({ to }: { to: Date }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (now === null) return <div className="h-[74px]" />;
  const left = Math.max(0, +to - now);
  if (left === 0) return <div className="inline-flex items-center gap-2 font-head font-bold text-lg"><span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" /> Happening today</div>;
  const parts: [number, string][] = [[Math.floor(left / 864e5), "Days"], [Math.floor(left / 36e5) % 24, "Hours"], [Math.floor(left / 6e4) % 60, "Mins"], [Math.floor(left / 1e3) % 60, "Secs"]];
  return (
    <div className="flex gap-2 sm:gap-3" aria-label="Time left until the event">
      {parts.map(([v, l]) => (
        <div key={l} className="min-w-[62px] sm:min-w-[72px] rounded-2xl bg-white/15 backdrop-blur border border-white/25 px-2 py-2.5 text-center">
          <div className="font-head font-extrabold text-2xl sm:text-3xl leading-none tabular-nums">{String(v).padStart(2, "0")}</div>
          <div className="text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold text-white/80 mt-1">{l}</div>
        </div>
      ))}
    </div>
  );
}

export default function UpcomingEvent({ events, heading = "Upcoming event" }: { events: PromoEvent[]; heading?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => { if (events.length < 2) return; const t = setInterval(() => setI((x) => (x + 1) % events.length), 9000); return () => clearInterval(t); }, [events.length]);
  if (!events.length) return null;
  const e = events[i];
  const when = parseWhen(e.date, e.time);
  const dateLabel = when ? when.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" }) : "";

  return (
    <div className="relative promo-wrap rounded-[32px] p-[3px] reveal">
      <div className="relative overflow-hidden rounded-[30px] text-white" style={{ background: "linear-gradient(125deg, var(--c-primary), var(--c-accent) 55%, var(--c-highlight))" }}>
        <span className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-white/15 blur-2xl promo-float" />
        <span className="pointer-events-none absolute -bottom-28 -left-10 w-80 h-80 rounded-full bg-black/10 blur-2xl promo-float [animation-delay:-3s]" />
        <div className={cx("relative grid gap-8 p-6 sm:p-8 lg:p-12 items-center", e.banner && "lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]")}>
          <div key={e.id} className="promo-in">
            <span className="inline-flex items-center gap-2 rounded-full bg-white text-ink px-4 py-1.5 text-xs font-extrabold uppercase tracking-[.16em] shadow-lg">
              <span className="relative flex w-2.5 h-2.5"><span className="absolute inset-0 rounded-full bg-red-500 animate-ping" /><span className="relative w-2.5 h-2.5 rounded-full bg-red-500" /></span>
              {heading}
            </span>
            {e.tagline && <p className="mt-4 font-semibold text-white/90 flex items-center gap-2"><Sparkles size={16} /> {e.tagline}</p>}
            <h2 className="mt-3 text-white text-3xl sm:text-4xl lg:text-5xl leading-[1.08] promo-shine">{e.title}</h2>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              {dateLabel && <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1.5"><CalendarDays size={15} />{dateLabel}</span>}
              {e.time && <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1.5"><Clock size={15} />{e.time}</span>}
              {e.location && <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1.5"><MapPin size={15} />{e.location}</span>}
            </div>
            {e.summary && <p className="mt-5 text-white/90 text-[1.05rem] leading-relaxed max-w-xl line-clamp-4">{e.summary}</p>}
            {when && <div className="mt-6"><Countdown to={when} /></div>}
            <div className="mt-7 flex flex-wrap gap-3">
              {e.registrationUrl && <a href={e.registrationUrl} target="_blank" rel="noreferrer" className="btn bg-white text-ink hover:scale-105 transition shadow-xl"><Ticket size={18} /> Register now</a>}
              <Link href={`/events/${e.slug}`} className="btn border-2 border-white/70 text-white hover:bg-white hover:text-ink transition">Event details <ArrowRight size={16} /></Link>
            </div>
          </div>
          {e.banner && (
            <div key={"b" + e.id} className="promo-in [animation-delay:.12s]">
              <div className="rounded-[24px] overflow-hidden bg-white shadow-[0_30px_60px_-25px_rgba(0,0,0,.55)] ring-4 ring-white/40 rotate-[1.2deg] hover:rotate-0 transition duration-500">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={e.banner} alt={e.title} className="block w-full h-auto" />
              </div>
            </div>
          )}
        </div>
        {events.length > 1 && (
          <div className="relative flex items-center justify-center gap-3 pb-6">
            <button type="button" aria-label="Previous event" onClick={() => setI((i - 1 + events.length) % events.length)} className="w-9 h-9 rounded-full bg-white/20 grid place-items-center hover:bg-white/35"><ChevronLeft size={18} /></button>
            {events.map((_, k) => <button key={k} type="button" aria-label={`Event ${k + 1}`} onClick={() => setI(k)} className={cx("h-2 rounded-full transition-all", k === i ? "w-7 bg-white" : "w-2 bg-white/45")} />)}
            <button type="button" aria-label="Next event" onClick={() => setI((i + 1) % events.length)} className="w-9 h-9 rounded-full bg-white/20 grid place-items-center hover:bg-white/35"><ChevronRight size={18} /></button>
          </div>
        )}
      </div>
    </div>
  );
}
