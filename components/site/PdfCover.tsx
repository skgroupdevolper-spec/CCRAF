"use client";
// Shows the first page of a PDF as its cover. The server renders it once and caches a small JPEG
// (/api/pdf-cover), so cards stay fast on every device. Falls back to the given cover if it can't be drawn.
import { useState } from "react";

export const pdfCoverUrl = (src: string) => `/api/pdf-cover?f=${encodeURIComponent(src)}`;

export default function PdfCover({ src, alt, fallback, className = "" }: { src: string; alt: string; fallback?: React.ReactNode; className?: string }) {
  const [state, setState] = useState<"loading" | "ok" | "fail">("loading");
  if (state === "fail" && fallback) return <>{fallback}</>;
  return (
    <div className={"relative w-full h-full grid place-items-center " + className}>
      {state === "loading" && <span className="absolute w-[62%] aspect-[3/4] rounded-md bg-white/80 shadow animate-pulse" aria-hidden />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pdfCoverUrl(src)} alt={alt} loading="lazy" decoding="async" onLoad={() => setState("ok")} onError={() => setState("fail")}
        className={"relative max-w-full max-h-full object-contain shadow-[0_10px_30px_-12px_rgba(0,0,0,.35)] rounded-sm bg-white transition-opacity duration-300 " + (state === "ok" ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
