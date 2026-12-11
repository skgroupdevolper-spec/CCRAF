import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getSettings, saveSettings, maskSecrets } from "@/lib/settings";

export async function GET() {
  const s = await getSession();
  if (s?.role !== "admin") return NextResponse.json({ error: "Admins only" }, { status: 403 });
  return NextResponse.json(maskSecrets(await getSettings()));
}
export async function PUT(req: Request) {
  const s = await getSession();
  if (s?.role !== "admin") return NextResponse.json({ error: "Admins only" }, { status: 403 });
  const body = await req.json();
  const next = await saveSettings(body);
  return NextResponse.json(maskSecrets(next));
}
