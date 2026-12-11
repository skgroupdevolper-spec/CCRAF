import { sql } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const after = Number(u.searchParams.get("after") || 0);
  const limit = Math.min(Number(u.searchParams.get("limit") || 20), 50);
  const rows = await sql(`SELECT id, title, body, link, kind, createdAt FROM notifications WHERE audience = 'public' AND id > ? ORDER BY id DESC LIMIT ${limit}`, [after]);
  return NextResponse.json({ rows });
}
