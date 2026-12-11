import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSession, hashPassword } from "@/lib/auth";
import { getRaw, sql } from "@/lib/db";

export async function PUT(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { name, current, password } = await req.json();
  const u = await getRaw("users", "id", s.id);
  if (!u) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (password) {
    if (String(password).length < 8) return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    if (!(await bcrypt.compare(current || "", String(u.passwordHash)))) return NextResponse.json({ error: "Current password is wrong" }, { status: 400 });
    await sql(`UPDATE users SET passwordHash = ? WHERE id = ?`, [await hashPassword(password), s.id]);
  }
  if (name) await sql(`UPDATE users SET name = ? WHERE id = ?`, [String(name).slice(0, 100), s.id]);
  return NextResponse.json({ ok: true });
}
