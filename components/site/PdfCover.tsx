"use client";
// Shows the first page of a PDF as its cover. Renders with pdf.js only when the card scrolls into view,
// reads just the bytes it needs (range requests) and remembers the result in this browser.
import { useEffect, useRef, useState } from "react";

const mem = new Map<string, string>();
const KEY = (u: string) => "pdfcover:v1:" + u;

async function render(url: string): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ url, disableAutoFetch: true, disableStream: true, rangeChunkSize: 65536 }).promise;
  try {
    const page = await doc.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(2, 720 / base.width);
    const vp = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally { doc.destroy(); }
}

export default function PdfCover({ src, alt, fallback, className = "" }: { src: string; alt: string; fallback?: React.ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [img, setImg] = useState<string | null>(() => mem.get(src) || null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (img) return;
    try { const c = localStorage.getItem(KEY(src)); if (c) { mem.set(src, c); setImg(c); return; } } catch {}
    const el = box.current; if (!el) return;
    let done = false;
    const io = new IntersectionObserver((es) => {
      if (done || !es.some((e) => e.isIntersecting)) return;
      done = true; io.disconnect();
      render(src).then((d) => { mem.set(src, d); setImg(d); try { localStorage.setItem(KEY(src), d); } catch {} }).catch(() => setFailed(true));
    }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [src, img]);

  if (failed && fallback) return <>{fallback}</>;
  return (
    <div ref={box} className={"relative w-full h-full grid place-items-center " + className}>
      {img
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={img} alt={alt} className="max-w-full max-h-full object-contain shadow-[0_10px_30px_-12px_rgba(0,0,0,.35)] rounded-sm bg-white" />
        : <span className="w-[62%] aspect-[3/4] rounded-md bg-white shadow animate-pulse" aria-label="Loading cover" />}
    </div>
  );
}
