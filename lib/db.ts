import "server-only";
import { createClient, type Client, type InValue } from "@libsql/client";
import { RESOURCES, RESOURCE_MAP, JSON_TYPES, type Resource } from "./resources";
import fs from "node:fs";
import path from "node:path";

export type Row = Record<string, any>;

const g = globalThis as unknown as { __db?: Client; __dbReady?: Promise<void> };

function client(): Client {
  if (!g.__db) {
    // On Vercel the project folder is read-only, so a demo database lives in /tmp (resets on cold start).
    const url = process.env.DATABASE_URL || (process.env.VERCEL ? "file:/tmp/ccraf.db" : "file:./data/ccraf.db");
    if (url.startsWith("file:")) {
      const p = url.replace("file:", "");
      fs.mkdirSync(path.dirname(path.resolve(p)), { recursive: true });
    }
    g.__db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  }
  return g.__db;
}

function columnsOf(r: Resource) {
  return r.fields
    .filter((f) => !(r.key === "users" && f.name === "password"))
    .map((f) => ({
      name: f.name,
      sql: f.type === "number" ? "REAL" : f.type === "boolean" ? "INTEGER" : "TEXT",
    }))
    .concat(r.key === "users" ? [{ name: "passwordHash", sql: "TEXT" }] : []);
}

async function migrate(db: Client) {
  await db.execute(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT, updatedAt TEXT)`);
  for (const r of RESOURCES) {
    const cols = columnsOf(r);
    await db.execute(
      `CREATE TABLE IF NOT EXISTS ${r.key} (id INTEGER PRIMARY KEY AUTOINCREMENT, ${cols
        .map((c) => `"${c.name}" ${c.sql}`)
        .join(", ")}, createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now')))`
    );
    // add columns that were introduced after the table was created
    const info = await db.execute(`PRAGMA table_info(${r.key})`);
    const have = new Set(info.rows.map((x: any) => x.name as string));
    for (const c of cols) if (!have.has(c.name)) await db.execute(`ALTER TABLE ${r.key} ADD COLUMN "${c.name}" ${c.sql}`);
  }
  await db.execute(`CREATE UNIQUE INDEX IF NOT EXISTS idx_sub_email ON subscribers(email)`);
  await db.execute(`CREATE INDEX IF NOT EXISTS idx_don_order ON donations(orderId)`);
}

export async function db(): Promise<Client> {
  const c = client();
  if (!g.__dbReady) {
    g.__dbReady = (async () => {
      if ((process.env.DATABASE_URL || "file:").startsWith("file:")) {
        for (const pragma of ["PRAGMA journal_mode = WAL", "PRAGMA busy_timeout = 8000", "PRAGMA synchronous = NORMAL"]) await c.execute(pragma).catch(() => {});
      }
      await migrate(c);
      const { seedIfEmpty } = await import("./seed");
      await seedIfEmpty(c);
    })().catch((e) => {
      g.__dbReady = undefined;
      throw e;
    });
  }
  await g.__dbReady;
  return c;
}

// ---------- encode / decode ----------
export function decode(resource: string, row: Row | undefined | null): Row | null {
  if (!row) return null;
  const r = RESOURCE_MAP[resource];
  const out: Row = { ...row };
  if (!r) return out;
  for (const f of r.fields) {
    const v = out[f.name];
    if (f.type === "boolean") out[f.name] = v === 1 || v === "1" || v === true;
    else if (JSON_TYPES.includes(f.type)) {
      try { out[f.name] = typeof v === "string" ? JSON.parse(v) : v ?? (f.type === "json" ? null : []); } catch { out[f.name] = f.type === "json" ? null : []; }
    } else if (f.type === "number") out[f.name] = v == null ? null : Number(v);
  }
  delete out.passwordHash;
  return out;
}

function encodeValue(type: string, v: any): InValue {
  if (v === undefined) return null;
  if (type === "boolean") return v === true || v === "true" || v === 1 || v === "1" || v === "on" ? 1 : 0;
  if (JSON_TYPES.includes(type as any)) {
    if (typeof v === "string") {
      if (type === "tags") return JSON.stringify(v.split(",").map((s) => s.trim()).filter(Boolean));
      return v;
    }
    return JSON.stringify(v ?? null);
  }
  if (type === "number") return v === "" || v == null ? null : Number(v);
  return v == null ? null : String(v);
}

export function clean(resource: string, data: Row, partial = false): Row {
  const r = RESOURCE_MAP[resource];
  const out: Row = {};
  for (const f of r.fields) {
    if (resource === "users" && f.name === "password") continue;
    if (!(f.name in data)) {
      if (!partial && f.default !== undefined) out[f.name] = encodeValue(f.type, f.default);
      continue;
    }
    out[f.name] = encodeValue(f.type, data[f.name]);
  }
  if (resource === "users" && data.passwordHash) out.passwordHash = data.passwordHash;
  return out;
}

// ---------- generic CRUD ----------
export async function list(
  resource: string,
  opts: { where?: Row; q?: string; limit?: number; offset?: number; order?: string } = {}
) {
  const r = RESOURCE_MAP[resource];
  if (!r) throw new Error("Unknown resource " + resource);
  const c = await db();
  const conds: string[] = [];
  const args: InValue[] = [];
  for (const [k, v] of Object.entries(opts.where || {})) {
    if (!/^[a-zA-Z]+$/.test(k)) continue;
    conds.push(`"${k}" = ?`);
    args.push(typeof v === "boolean" ? (v ? 1 : 0) : v);
  }
  if (opts.q) {
    const cols = r.searchable || r.fields.filter((f) => f.list && ["text", "email", "slug"].includes(f.type)).map((f) => f.name);
    if (cols.length) {
      conds.push("(" + cols.map((col) => `"${col}" LIKE ?`).join(" OR ") + ")");
      cols.forEach(() => args.push(`%${opts.q}%`));
    }
  }
  const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
  const order = sanitizeOrder(opts.order || r.sort || "id DESC");
  const limit = Math.min(opts.limit ?? 500, 5000);
  const res = await c.execute({
    sql: `SELECT * FROM ${r.key} ${where} ORDER BY ${order} LIMIT ${limit} OFFSET ${opts.offset ?? 0}`,
    args,
  });
  const total = await c.execute({ sql: `SELECT COUNT(*) as n FROM ${r.key} ${where}`, args });
  return { rows: res.rows.map((x) => decode(resource, x as Row)!), total: Number((total.rows[0] as any).n) };
}

function sanitizeOrder(o: string) {
  return o
    .split(",")
    .map((p) => p.trim().split(/\s+/))
    .filter(([c]) => /^[a-zA-Z]+$/.test(c))
    .map(([c, d]) => `"${c}" ${/desc/i.test(d || "") ? "DESC" : "ASC"}`)
    .join(", ") || "id DESC";
}

export async function all(resource: string, where?: Row, order?: string, limit?: number) {
  return (await list(resource, { where, order, limit })).rows;
}

export async function get(resource: string, id: number | string) {
  const c = await db();
  const res = await c.execute({ sql: `SELECT * FROM ${RESOURCE_MAP[resource].key} WHERE id = ?`, args: [Number(id)] });
  return decode(resource, res.rows[0] as Row);
}

export async function getBy(resource: string, field: string, value: InValue) {
  if (!/^[a-zA-Z]+$/.test(field)) return null;
  const c = await db();
  const res = await c.execute({ sql: `SELECT * FROM ${RESOURCE_MAP[resource].key} WHERE "${field}" = ? LIMIT 1`, args: [value] });
  return decode(resource, res.rows[0] as Row);
}

export async function getRaw(resource: string, field: string, value: InValue) {
  const c = await db();
  const res = await c.execute({ sql: `SELECT * FROM ${RESOURCE_MAP[resource].key} WHERE "${field}" = ? LIMIT 1`, args: [value] });
  return (res.rows[0] as Row) || null;
}

export async function insert(resource: string, data: Row) {
  const c = await db();
  const row = clean(resource, data);
  const keys = Object.keys(row);
  const res = await c.execute({
    sql: `INSERT INTO ${RESOURCE_MAP[resource].key} (${keys.map((k) => `"${k}"`).join(",")}) VALUES (${keys.map(() => "?").join(",")})`,
    args: keys.map((k) => row[k]),
  });
  return get(resource, Number(res.lastInsertRowid));
}

export async function update(resource: string, id: number | string, data: Row) {
  const c = await db();
  const row = clean(resource, data, true);
  const keys = Object.keys(row);
  if (keys.length)
    await c.execute({
      sql: `UPDATE ${RESOURCE_MAP[resource].key} SET ${keys.map((k) => `"${k}" = ?`).join(", ")}, updatedAt = datetime('now') WHERE id = ?`,
      args: [...keys.map((k) => row[k]), Number(id)],
    });
  return get(resource, id);
}

export async function remove(resource: string, id: number | string) {
  const c = await db();
  await c.execute({ sql: `DELETE FROM ${RESOURCE_MAP[resource].key} WHERE id = ?`, args: [Number(id)] });
}

export async function sql(query: string, args: InValue[] = []) {
  const c = await db();
  return (await c.execute({ sql: query, args })).rows as Row[];
}
