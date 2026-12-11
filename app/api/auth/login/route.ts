import { NextResponse } from "next/server";
import { login, signSession, COOKIE } from "@/lib/auth";
import { limited } from "@/lib/http";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  if (limited(req, "login", 8, 5 * 60_000)) return NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  await db();
  const { email, password } = await req.json().catch(() => ({}));
  const s = await login(email, password);
  if (!s) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  const res = NextResponse.json({ ok: true, user: s });
  res.cookies.set(COOKIE, await signSession(s), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !process.env.INSECURE_COOKIE, path: "/", maxAge: 7 * 86400 });
  return res;
}
