import { getSession } from "@/lib/auth";
import { adminPath, setAdminPath, fromEnv } from "@/lib/admin-path";

export async function GET() {
  const s = await getSession();
  if (!s || s.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });
  return Response.json({ path: adminPath(), locked: fromEnv() });
}
export async function PUT(req: Request) {
  const s = await getSession();
  if (!s || s.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });
  if (fromEnv()) return Response.json({ error: "Set by the ADMIN_PATH environment variable on the server." }, { status: 400 });
  const { path } = await req.json().catch(() => ({}));
  try { setAdminPath(String(path || "").trim().toLowerCase()); } catch (e: any) { return Response.json({ error: e.message }, { status: 400 }); }
  return Response.json({ ok: true, path: adminPath() });
}
