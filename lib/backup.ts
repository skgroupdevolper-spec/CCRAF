import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { db } from "./db";

const DIR = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || "./data", "backups");
const KEEP = 14;

/** One consistent copy of the database per day (SQLite VACUUM INTO), oldest copies removed after 14 days. */
export async function dailyBackup() {
  if (!(process.env.DATABASE_URL || "file:").startsWith("file:")) return;
  await fs.mkdir(DIR, { recursive: true });
  const file = path.join(DIR, `ccraf-${new Date().toISOString().slice(0, 10)}.db`);
  try { await fs.access(file); return; } catch {}
  const c = await db();
  await c.execute({ sql: "VACUUM INTO ?", args: [file] });
  const old = (await fs.readdir(DIR)).filter((f) => /^ccraf-\d{4}-\d{2}-\d{2}\.db$/.test(f)).sort().reverse().slice(KEEP);
  for (const f of old) await fs.unlink(path.join(DIR, f)).catch(() => {});
  console.log("[backup] saved", path.basename(file));
}

export async function latestBackup() {
  try { return (await fs.readdir(DIR)).filter((f) => f.endsWith(".db")).sort().pop() || null; } catch { return null; }
}
