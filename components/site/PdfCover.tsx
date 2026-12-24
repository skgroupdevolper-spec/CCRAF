"use client";
// Shows the first page of a PDF as its cover. The server renders it once and caches a small JPEG
// (/api/pdf-cover), so cards stay fast on every device. Falls back to the given cover if it can't be drawn.
import { useState } from "react";

export const pdfCoverUrl = (src: string) => `/api/pdf-cover?f=${encodeURIComponent(src)}`;

export default function PdfCover({ src, alt, fallback, className = "" }: { src: string; alt: string; fallback?: React.ReactNode; className?: string }) {
  const [state, setState] = useState<"loading" | "ok" | "fail">("loading");
  if (state === "fail" && fallback) return <>{fallback}</>;
  return (
    <div className={"relative w-full " + className}>
      {state === "loading" && <span className="block w-full aspect-[1/1.414] bg-black/5 animate-pulse" aria-hidden />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pdfCoverUrl(src)} alt={alt} loading="lazy" decoding="async" onLoad={() => setState("ok")} onError={() => setState("fail")}
        className={"block w-full h-auto bg-white transition-opacity duration-300 " + (state === "ok" ? "opacity-100" : "absolute inset-0 opacity-0")} />
    </div>
  );
}
