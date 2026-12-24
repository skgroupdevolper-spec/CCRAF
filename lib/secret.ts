import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

// Key that signs admin logins. Uses AUTH_SECRET if set; otherwise creates a random one on first start
// and keeps it in the private data folder, so no secret ever has to be typed into a hosting panel.
let cached: Uint8Array | null = null;
export function authSecret(): Uint8Array {
  if (cached) return cached;
  let s = process.env.AUTH_SECRET || "";
  if (!s || s.startsWith("change-me")) {
    const dir = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || (process.env.VERCEL ? "/tmp" : "./data"));
    const file = path.join(dir, ".auth-secret");
    try { s = fs.readFileSync(file, "utf8").trim(); } catch {}
    if (s.length < 32) {
      s = crypto.randomBytes(48).toString("base64url");
      try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, s, { mode: 0o600 }); } catch {}
    }
  }
  cached = new TextEncoder().encode(s);
  return cached;
}
