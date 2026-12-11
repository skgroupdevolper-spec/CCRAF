import "server-only";
import { NextResponse } from "next/server";

const hits = new Map<string, number[]>();
/** Tiny in-memory rate limiter: max `n` requests per `ms` per key. */
export function limited(req: Request, bucket: string, n = 8, ms = 60_000) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const k = bucket + ":" + ip, now = Date.now();
  const arr = (hits.get(k) || []).filter((t) => now - t < ms);
  arr.push(now);
  hits.set(k, arr);
  return arr.length > n;
}
export const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
export const ok = (data: any = { ok: true }) => NextResponse.json(data);
export const str = (v: any, max = 2000) => String(v ?? "").trim().slice(0, max);
export const isEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
