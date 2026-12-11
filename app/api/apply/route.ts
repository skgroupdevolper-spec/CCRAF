import { insert } from "@/lib/db";
import { limited, bad, ok, str, isEmail, esc } from "@/lib/http";
import { notify } from "@/lib/notify";
import { sendTemplate, notifyAdminByEmail } from "@/lib/mail";

const KINDS = ["volunteer", "partner", "internship", "career"];
export async function POST(req: Request) {
  if (limited(req, "apply", 5)) return bad("Too many requests", 429);
  const b = await req.json().catch(() => ({}));
  const kind = KINDS.includes(b.kind) ? b.kind : "volunteer";
  const d = { kind, name: str(b.name, 120), email: str(b.email, 200), phone: str(b.phone, 20), organization: str(b.organization, 200), position: str(b.position, 200), message: str(b.message, 5000), resumeUrl: str(b.resumeUrl, 500), status: "new" };
  if (!d.name || !isEmail(d.email)) return bad("Name and a valid email are required");
  const row = await insert("applications", d);
  await notify({ audience: "admin", kind: "application", title: `New ${kind} application`, body: `${d.name} · ${d.email}`, link: `/admin/r/applications/${row?.id}` });
  sendTemplate("application", d.email, { name: d.name, kind });
  notifyAdminByEmail("application", `New ${kind} application – ${d.name}`, `<p><b>${esc(d.name)}</b> (${esc(d.email)}, ${esc(d.phone)}) · ${esc(d.organization)}</p><p>${esc(d.message)}</p>`);
  return ok();
}
