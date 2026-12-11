import { insert } from "@/lib/db";
import { limited, bad, ok, str, isEmail, esc } from "@/lib/http";
import { notify } from "@/lib/notify";
import { sendTemplate, notifyAdminByEmail } from "@/lib/mail";

export async function POST(req: Request) {
  if (limited(req, "contact", 5)) return bad("Too many requests, please wait a minute", 429);
  const b = await req.json().catch(() => ({}));
  const d = { name: str(b.name, 120), email: str(b.email, 200), phone: str(b.phone, 20), subject: str(b.subject, 200), message: str(b.message, 5000), isRead: false };
  if (!d.name || !isEmail(d.email) || !d.message) return bad("Name, a valid email and message are required");
  const row = await insert("messages", d);
  await notify({ audience: "admin", kind: "message", title: `New message from ${d.name}`, body: d.subject || d.message.slice(0, 120), link: `/admin/r/messages/${row?.id}` });
  sendTemplate("contact", d.email, { name: d.name });
  notifyAdminByEmail("message", `Contact: ${d.subject || d.name}`, `<p><b>${esc(d.name)}</b> (${esc(d.email)}, ${esc(d.phone)})</p><p>${esc(d.message).replace(/\n/g, "<br>")}</p>`);
  return ok();
}
