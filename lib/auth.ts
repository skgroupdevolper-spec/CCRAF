import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { getRaw } from "./db";

export const COOKIE = "ccraf_admin";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-change-me-ccraf-please");

export type Session = { id: number; email: string; name: string; role: "admin" | "editor" };

export async function signSession(s: Session) {
  return new SignJWT(s as any).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(secret());
}

export async function verifyToken(token?: string): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as Session;
  } catch {
    return null;
  }
}

export async function getSession() {
  const c = await cookies();
  return verifyToken(c.get(COOKIE)?.value);
}

export async function login(email: string, password: string) {
  const u = await getRaw("users", "email", (email || "").toLowerCase().trim());
  if (!u || !u.passwordHash) return null;
  const ok = await bcrypt.compare(password || "", String(u.passwordHash));
  if (!ok) return null;
  return { id: Number(u.id), email: String(u.email), name: String(u.name), role: (u.role as any) || "editor" } as Session;
}

export const hashPassword = (p: string) => bcrypt.hash(p, 10);
