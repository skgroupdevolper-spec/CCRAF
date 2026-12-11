import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { insert } from "@/lib/db";
import { UPLOAD_DIR, MIME } from "@/lib/storage";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData();
  const files = form.getAll("file").filter((f): f is File => typeof f !== "string");
  if (!files.length) return NextResponse.json({ error: "No file" }, { status: 400 });
  const ym = new Date().toISOString().slice(0, 7);
  await fs.mkdir(path.join(UPLOAD_DIR, ym), { recursive: true });
  const out = [];
  for (const file of files) {
    const ext = path.extname(file.name).toLowerCase();
    if (!MIME[ext]) return NextResponse.json({ error: `File type ${ext} not allowed` }, { status: 400 });
    if (file.size > 20 * 1024 * 1024) return NextResponse.json({ error: "Max 20 MB per file" }, { status: 400 });
    const base = path.basename(file.name, ext).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "file";
    const name = `${base}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    await fs.writeFile(path.join(UPLOAD_DIR, ym, name), Buffer.from(await file.arrayBuffer()));
    const url = `/uploads/${ym}/${name}`;
    out.push(await insert("media", { name: file.name, url, mime: MIME[ext], size: file.size }));
  }
  return NextResponse.json({ files: out, url: out[0]?.url });
}
