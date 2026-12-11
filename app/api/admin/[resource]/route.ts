import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { list, insert } from "@/lib/db";
import { canAccess, beforeSave, afterSave } from "@/lib/admin-hooks";
import { RESOURCE_MAP } from "@/lib/resources";

type P = { params: Promise<{ resource: string }> };

export async function GET(req: Request, { params }: P) {
  const { resource } = await params;
  const s = await getSession();
  if (!canAccess(s, resource)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const u = new URL(req.url);
  const where: Record<string, any> = {};
  for (const f of RESOURCE_MAP[resource].fields) {
    const v = u.searchParams.get(f.name);
    if (v !== null && v !== "") where[f.name] = f.type === "boolean" ? v === "true" : v;
  }
  const limit = Math.min(Number(u.searchParams.get("limit") || 25), 500);
  const page = Math.max(1, Number(u.searchParams.get("page") || 1));
  const data = await list(resource, { where, q: u.searchParams.get("q") || undefined, limit, offset: (page - 1) * limit, order: u.searchParams.get("order") || undefined });
  return NextResponse.json({ ...data, page, limit });
}

export async function POST(req: Request, { params }: P) {
  const { resource } = await params;
  const s = await getSession();
  if (!canAccess(s, resource)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const body = await req.json();
    delete body.id;
    const data = await beforeSave(resource, body);
    const row = await insert(resource, data);
    const final = await afterSave(resource, row, data, true);
    return NextResponse.json(final || row);
  } catch (e: any) {
    return NextResponse.json({ error: e.message?.includes("UNIQUE") ? "This entry already exists" : e.message }, { status: 400 });
  }
}
