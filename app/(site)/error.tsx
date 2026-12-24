"use client";
// Shown instead of a raw error if anything on a page fails. Retries automatically once.
import { useEffect } from "react";
import Link from "next/link";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
    const k = "ccraf-retry:" + location.pathname;
    if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, "1"); const t = setTimeout(reset, 1200); return () => clearTimeout(t); }
  }, [error, reset]);
  return (
    <section className="container-x py-24 text-center text-ink">
      <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-brand text-white grid place-items-center text-3xl">↻</div>
      <h1 className="mt-6 text-3xl md:text-4xl">Just a moment…</h1>
      <p className="mt-3 text-muted max-w-md mx-auto">This page didn&apos;t load properly. Please try again — everything else on the site is working.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button onClick={() => { sessionStorage.removeItem("ccraf-retry:" + location.pathname); reset(); }} className="btn btn-primary">Try again</button>
        <Link href="/" className="btn btn-ghost">Go to home</Link>
        <Link href="/donate" className="btn btn-ghost">Donate</Link>
      </div>
    </section>
  );
}
