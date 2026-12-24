import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

// Private address of the admin login page (e.g. https://ccraf.com/portal-7f3k2q).
// /admin itself shows "not found" to anyone who is not signed in, so attackers can't find the login form.
// Order: ADMIN_PATH env → saved file in the private data folder → a random one created on first start.
const dir = () => path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || (process.env.VERCEL ? "/tmp" : "./data"));
const file = () => path.join(dir(), ".admin-path");
let cache: { v: string; t: number } | null = null;
export const RESERVED = ["admin", "api", "uploads", "wp-content", "wp-admin", "wp-login.php", "_next", "login", "donate", "blog", "events", "causes", "focus-areas"];
export const validSlug = (s: string) => /^[a-z0-9][a-z0-9-]{5,39}$/.test(s) && !RESERVED.includes(s);

export function adminPath(): string {
  if (process.env.ADMIN_PATH && validSlug(process.env.ADMIN_PATH)) return process.env.ADMIN_PATH;
  if (cache && Date.now() - cache.t < 15_000) return cache.v;
  let v = "";
  try { v = fs.readFileSync(file(), "utf8").trim(); } catch {}
  if (!validSlug(v)) {
    v = "portal-" + crypto.randomBytes(5).toString("hex");
    try { fs.mkdirSync(dir(), { recursive: true }); fs.writeFileSync(file(), v, { mode: 0o600 }); } catch {}
  }
  cache = { v, t: Date.now() };
  return v;
}

export function setAdminPath(v: string) {
  if (!validSlug(v)) throw new Error("Use 6–40 lowercase letters, numbers or dashes.");
  fs.mkdirSync(dir(), { recursive: true });
  fs.writeFileSync(file(), v, { mode: 0o600 });
  cache = { v, t: Date.now() };
}
export const fromEnv = () => !!(process.env.ADMIN_PATH && validSlug(process.env.ADMIN_PATH));
