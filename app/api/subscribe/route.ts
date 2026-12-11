import { sql } from "@/lib/db";
import { limited, bad, ok, str, isEmail, esc } from "@/lib/http";
import { notify } from "@/lib/notify";
import { sendTemplate, notifyAdminByEmail } from "@/lib/mail";

export async function POST(req: Request) {
  if (limited(req, "sub", 5)) return bad("Too many requests", 429);
  const b = await req.json().catch(() => ({}));
  const email = str(b.email, 200).toLowerCase();
  if (!isEmail(email)) return bad("Please enter a valid email");
  const exists = await sql(`SELECT id, active FROM subscribers WHERE email = ?`, [email]);
  if (exists.length) {
    await sql(`UPDATE subscribers SET active = 1 WHERE email = ?`, [email]);
    return ok({ message: "You're already subscribed — thank you!" });
  }
  await sql(`INSERT INTO subscribers (email, name, active) VALUES (?, ?, 1)`, [email, str(b.name, 100)]);
  await notify({ audience: "admin", kind: "subscriber", title: "New subscriber", body: email, link: "/admin/r/subscribers" });
  sendTemplate("subscribe", email, { email });
  notifyAdminByEmail("subscriber", "New newsletter subscriber", `<p><b>${esc(email)}</b> joined your newsletter list.</p>`, { emoji: "🌱", link: "/admin/r/subscribers" });
  return ok({ message: "Subscribed! Welcome to the community." });
}
