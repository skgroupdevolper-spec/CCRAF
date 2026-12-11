import { insert } from "@/lib/db";
import { limited, bad, ok, str, isEmail, esc } from "@/lib/http";
import { notify } from "@/lib/notify";
import { sendTemplate, notifyAdminByEmail, siteUrl } from "@/lib/mail";
import { FORMS } from "@/lib/forms";
import { UPLOAD_DIR } from "@/lib/storage";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const KINDS = ["volunteer", "partner", "internship", "career"];
const OK_EXT = [".pdf", ".doc", ".docx", ".png", ".jpg", ".jpeg"];

export async function POST(req: Request) {
  if (limited(req, "apply", 5)) return bad("Too many requests, please wait a minute", 429);
  const isMultipart = (req.headers.get("content-type") || "").includes("multipart/form-data");
  const answers: Record<string, any> = {};
  const files: Record<string, string> = {};
  let kind = "volunteer";

  if (isMultipart) {
    const fd = await req.formData();
    kind = KINDS.includes(String(fd.get("kind"))) ? String(fd.get("kind")) : "volunteer";
    const def = FORMS[kind];
    const labels: Record<string, string> = {};
    const publicFields = new Set<string>();
    def.sections.forEach((s) => s.fields.forEach((f) => { labels[f.name] = f.label; if (f.public) publicFields.add(f.name); }));
    for (const [k, v] of fd.entries()) {
      if (k === "kind") continue;
      if (typeof v === "string") {
        const val = str(v, 5000);
        if (!val) continue;
        answers[k] = answers[k] ? [].concat(answers[k], val as any) : val;
      } else if (v.size > 0) {
        if (v.size > 5 * 1024 * 1024) return bad(`${v.name} is larger than 5 MB`);
        const ext = path.extname(v.name).toLowerCase();
        if (!OK_EXT.includes(ext)) return bad(`${v.name}: only PDF, DOC or image files are allowed`);
        const ym = new Date().toISOString().slice(0, 7);
        const isPublic = publicFields.has(k);
        if (isPublic && ![".png", ".jpg", ".jpeg"].includes(ext)) return bad(`${v.name}: photo / logo must be JPG or PNG`);
        const dir = isPublic ? path.join(UPLOAD_DIR, "members", ym) : path.join(UPLOAD_DIR, "private", "applications", ym);
        await fs.mkdir(dir, { recursive: true });
        const name = `${kind}-${crypto.randomBytes(8).toString("hex")}${ext}`;
        await fs.writeFile(path.join(dir, name), Buffer.from(await v.arrayBuffer()));
        if (isPublic) answers.__photo = `/uploads/members/${ym}/${name}`;
        else files[labels[k] || k] = `/api/admin/file/applications/${ym}/${name}`;
      }
    }
    for (const s of def.sections) for (const f of s.fields)
      if (f.required && f.type !== "file" && f.type !== "agree" && !answers[f.name]) return bad(`Please fill: ${f.label}`);
    // readable copy keyed by question label
    const readable: Record<string, any> = {};
    for (const s of def.sections) for (const f of s.fields) if (answers[f.name] && f.type !== "agree") readable[f.label] = answers[f.name];
    Object.assign(readable, Object.fromEntries(Object.entries(files).map(([k, v]) => [`📎 ${k}`, v])));
    answers.__readable = readable;
  } else {
    const b = await req.json().catch(() => ({}));
    kind = KINDS.includes(b.kind) ? b.kind : "volunteer";
    Object.assign(answers, b);
  }

  const d = {
    kind, name: str(answers.name, 120), email: str(answers.email, 200), phone: str(answers.phone, 20),
    organization: str(answers.organization, 200), position: str(answers.position || answers.category, 200),
    message: str(answers.message, 5000), resumeUrl: files["CV / Resume (PDF/DOC)"] || files["Resume / CV (PDF or DOC, max 5 MB)"] || files["Resume / Profile (PDF or DOC)"] || str(answers.resumeUrl, 500),
    details: answers.__readable || {}, status: "new", photo: answers.__photo || "", city: str(answers.city, 120), published: false,
    role: kind === "partner" ? str(answers.orgType, 120) : `${kind === "internship" ? "Intern" : "Volunteer"}${answers.interests ? " · " + [].concat(answers.interests)[0] : ""}`,
  };
  if (!d.name || !isEmail(d.email)) return bad("Name and a valid email are required");
  const row = await insert("applications", d);
  await notify({ audience: "admin", kind: "application", title: `New ${kind} application`, body: `${d.name} · ${d.email}`, link: `/admin/r/applications/${row?.id}` });
  const entries = Object.entries(d.details as Record<string, any>).filter(([, v]) => v !== "" && v != null);
  const val = (v: any) => (String(v).startsWith("/api/") || String(v).startsWith("/uploads/") ? `<a href="${siteUrl()}${v}">Open file</a>` : esc(Array.isArray(v) ? v.join(", ") : String(v)).replace(/\n/g, "<br>"));
  const summary = entries.filter(([, v]) => !String(v).startsWith("/api/") && !String(v).startsWith("/uploads/") && String(v).length < 160).slice(0, 8).map(([k, v]) => [esc(k), val(v)] as [string, string]);
  sendTemplate("application", d.email, { name: d.name, kind, summary });
  notifyAdminByEmail("application", `New ${kind} application – ${d.name}`, `<p>Review the full application in the admin panel. Approve it to show this person on the website.</p>`, {
    emoji: "🤝", link: `/admin/r/applications/${row?.id}`, rows: entries.map(([k, v]) => [esc(k), val(v)] as [string, string]),
  });
  return ok();
}
