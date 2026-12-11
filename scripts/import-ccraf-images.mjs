// Copies every image / PDF / logo still loaded from ccraf.com into your own server
// (data/uploads/ccraf/…) and rewrites the database to use the local copies.
// Run once after deploying:   npm run import-images
import { createClient } from "@libsql/client";
import fs from "node:fs/promises";
import path from "node:path";

const url = process.env.DATABASE_URL || "file:./data/ccraf.db";
const db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
const UPLOAD = path.resolve(process.env.UPLOAD_DIR || "./data/uploads");
const RE = /https?:\/\/(?:www\.)?ccraf\.com\/wp-content\/uploads\/[^"'\s)<>\\]+/g;

// Settings defaults live in code: make sure they are stored so we can rewrite them too.
const DEFAULT_LOGO = "https://ccraf.com/wp-content/uploads/2026/01/FOUNDER-INFOTECH-LOGO.pdf.png";

const tables = (await db.execute(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`)).rows.map((r) => r.name);
const found = new Set([DEFAULT_LOGO]);
for (const t of tables) {
  const rows = (await db.execute(`SELECT * FROM "${t}"`)).rows;
  for (const r of rows) for (const v of Object.values(r)) if (typeof v === "string") for (const m of v.match(RE) || []) found.add(m);
}
console.log(`Found ${found.size} ccraf.com files`);

const map = new Map();
for (const src of found) {
  const rel = new URL(src).pathname.replace(/^\/wp-content\/uploads\//, "");
  const dest = path.join(UPLOAD, "ccraf", rel);
  try {
    await fs.access(dest);
  } catch {
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(res.status);
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.writeFile(dest, Buffer.from(await res.arrayBuffer()));
      const local = `/uploads/ccraf/${rel}`;
      await db.execute({ sql: `INSERT INTO media (name, url, mime, size) VALUES (?, ?, ?, ?)`, args: [path.basename(rel), local, res.headers.get("content-type") || "", (await fs.stat(dest)).size] });
      console.log("✓", rel);
    } catch (e) { console.log("✗", src, e.message); continue; }
  }
  map.set(src, `/uploads/ccraf/${rel}`);
}

// rewrite database values
let changed = 0;
for (const t of tables) {
  const cols = (await db.execute(`PRAGMA table_info("${t}")`)).rows.map((c) => c.name);
  const pk = cols.includes("id") ? "id" : cols.includes("key") ? "key" : null;
  if (!pk) continue;
  const rows = (await db.execute(`SELECT * FROM "${t}"`)).rows;
  for (const r of rows) {
    const upd = {};
    for (const c of cols) { const v = r[c]; if (typeof v === "string" && RE.test(v)) { RE.lastIndex = 0; upd[c] = v.replace(RE, (m) => map.get(m) || m); } RE.lastIndex = 0; }
    const keys = Object.keys(upd);
    if (keys.length) { await db.execute({ sql: `UPDATE "${t}" SET ${keys.map((k) => `"${k}" = ?`).join(", ")} WHERE "${pk}" = ?`, args: [...keys.map((k) => upd[k]), r[pk]] }); changed++; }
  }
}
// logo default (if settings never saved)
if (map.has(DEFAULT_LOGO)) {
  const s = (await db.execute(`SELECT value FROM settings WHERE key='site'`)).rows[0];
  const obj = s ? JSON.parse(s.value) : {};
  obj.general = { ...(obj.general || {}), logo: obj.general?.logo && !obj.general.logo.includes("ccraf.com") ? obj.general.logo : map.get(DEFAULT_LOGO) };
  await db.execute({ sql: `INSERT INTO settings (key, value) VALUES ('site', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, args: [JSON.stringify(obj)] });
}
console.log(`Done. Updated ${changed} records. Restart the site to see local images.`);
