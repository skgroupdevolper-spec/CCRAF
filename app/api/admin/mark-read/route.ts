import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
export async function POST() {
  await sql(`UPDATE notifications SET isRead = 1 WHERE audience = 'admin'`);
  return NextResponse.json({ ok: true });
}
