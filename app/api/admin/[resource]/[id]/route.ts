import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { get, update, remove } from "@/lib/db";
import { canAccess, beforeSave, afterSave } from "@/lib/admin-hooks";
import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/storage";

type P = { params: Promise<{ resource: string; id: string }> };

export async function GET(_: Request, { params }: P) {
  const { resource, id } = await params;
  if (!canAccess(await getSession(), resource)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const row = await get(resource, id);
  return row ? NextResponse.json(row) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function PUT(req: Request, { params }: P) {
  const { resource, id } = await params;
  if (!canAccess(await getSession(), resource)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const existing = await get(resource, id);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  try {
    const body = await req.json();
    delete body.id; delete body.createdAt; delete body.updatedAt;
    const data = await beforeSave(resource, body, existing);
    const row = await update(resource, id, data);
    const final = await afterSave(resource, row, data, false);
    return NextResponse.json(final || row);
  } catch (e: any) {
    return NextResponse.json({ error: e.message?.includes("UNIQUE") ? "This entry already exists" : e.message }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: P) {
  const { resource, id } = await params;
  const s = await getSession();
  if (!canAccess(s, resource)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (resource === "users" && Number(id) === s!.id) return NextResponse.json({ error: "You cannot delete yourself" }, { status: 400 });
  if (resource === "media") {
    const m = await get("media", id);
    if (m?.url?.startsWith("/uploads/")) await fs.unlink(path.join(UPLOAD_DIR, m.url.replace("/uploads/", ""))).catch(() => {});
  }
  await remove(resource, id);
  return NextResponse.json({ ok: true });
}
