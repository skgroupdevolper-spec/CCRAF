"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Hero3D = dynamic(() => import("./Hero3D"), { ssr: false });

export default function Hero3DLoader() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let webgl = false;
    try { const c = document.createElement("canvas"); webgl = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch {}
    if (reduce || !webgl) return;
    // defer until idle so the page paints first
    const idle = (window as any).requestIdleCallback || ((f: any) => setTimeout(f, 300));
    idle(() => setOk(true));
  }, []);
  return ok ? <div className="absolute inset-0"><Hero3D /></div> : null;
}
