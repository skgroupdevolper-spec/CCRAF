import "server-only";
import { sql } from "./db";

// ---------- Admin reports: one definition per report, used by the screen, CSV and PDF ----------
export type Col = { key: string; label: string; fmt?: "inr" | "date" | "bool" | "pct" | "num"; wide?: boolean };
export type Report = {
  title: string; period: string;
  summary: { label: string; value: string | number; fmt?: "inr" | "num" }[];
  charts: { title: string; fmt?: "inr" | "num"; rows: { label: string; value: number }[] }[];
  columns: Col[]; rows: Record<string, any>[];
  cards?: { title: string; subtitle?: string; photo?: string; fields: [string, string][] }[]; // detailed profile view
};
export type Params = { from?: string; to?: string; status?: string; method?: string; cause?: string; approved?: string; q?: string; id?: string };

type Def = {
  key: string; title: string; group: "Fundraising" | "People" | "Engagement" | "Overview"; icon: string; color: string; description: string;
  filters: ("status" | "method" | "cause" | "approved")[];
  statusOptions?: string[];
  build: (p: Params) => Promise<Omit<Report, "title" | "period">>;
};

const DATE = (col = "createdAt") => `substr(COALESCE(${col}, createdAt),1,10)`;
function range(p: Params, col = "createdAt") {
  const w: string[] = [], a: any[] = [];
  if (p.from) { w.push(`${DATE(col)} >= ?`); a.push(p.from); }
  if (p.to) { w.push(`${DATE(col)} <= ?`); a.push(p.to); }
  return { w, a };
}
const where = (w: string[]) => (w.length ? " WHERE " + w.join(" AND ") : "");
const num = (v: any) => Number(v || 0);
const group = (rows: any[], key: (r: any) => string, val: (r: any) => number = () => 1) => {
  const m = new Map<string, number>();
  for (const r of rows) { const k = key(r) || "—"; m.set(k, (m.get(k) || 0) + val(r)); }
  return [...m.entries()].map(([label, value]) => ({ label, value })).sort((x, y) => y.value - x.value);
};
const month = (d?: string) => (d ? String(d).slice(0, 7) : "");
const det = (r: any) => { try { return typeof r.details === "string" ? JSON.parse(r.details || "{}") : r.details || {}; } catch { return {}; } };
const pick = (d: Record<string, any>, ...res: RegExp[]) => { for (const re of res) { const k = Object.keys(d).find((x) => re.test(x)); if (k && d[k] !== "" && d[k] != null) return Array.isArray(d[k]) ? d[k].join(", ") : String(d[k]); } return ""; };
const isFile = (v: any) => typeof v === "string" && /^\/(api|uploads)\//.test(v);

async function applications(kind: string, p: Params) {
  const { w, a } = range(p);
  w.push("kind = ?"); a.push(kind);
  if (p.status) { w.push("status = ?"); a.push(p.status); }
  if (p.approved === "yes") w.push("COALESCE(published,0) = 1");
  if (p.approved === "no") w.push("COALESCE(published,0) = 0");
  if (p.q) { w.push("(name LIKE ? OR email LIKE ? OR city LIKE ? OR organization LIKE ?)"); a.push(...Array(4).fill(`%${p.q}%`)); }
  if (p.id) { w.push("id = ?"); a.push(Number(p.id)); }
  return (await sql(`SELECT * FROM applications${where(w)} ORDER BY id DESC LIMIT 5000`, a)).map((r: any) => ({ ...r, d: det(r) }));
}
function profileCards(rows: any[]) {
  return rows.map((r) => ({
    title: r.name, subtitle: [r.role || r.kind, r.city, r.status].filter(Boolean).join(" · "), photo: r.photo || "",
    fields: [["Email", r.email], ["Phone", r.phone], ["Applied on", String(r.createdAt || "").slice(0, 10)], ["Approved on website", r.published ? "Yes" : "No"],
      ...Object.entries(r.d as Record<string, any>).filter(([k, v]) => v !== "" && v != null && !/full name|email address|mobile number|declare|confirm the/i.test(k)).map(([k, v]) => [k, isFile(v) ? "File attached (open in admin)" : Array.isArray(v) ? v.join(", ") : String(v)])] as [string, string][],
  }));
}
const appSummary = (rows: any[]) => [
  { label: "Applications", value: rows.length, fmt: "num" as const },
  { label: "New", value: rows.filter((r) => r.status === "new").length, fmt: "num" as const },
  { label: "Accepted", value: rows.filter((r) => r.status === "accepted").length, fmt: "num" as const },
  { label: "Shown on website", value: rows.filter((r) => r.published).length, fmt: "num" as const },
];
const APP_STATUS = ["new", "reviewing", "shortlisted", "accepted", "rejected"];

export const REPORTS: Def[] = [
  {
    key: "overview", title: "Organisation overview", group: "Overview", icon: "LayoutDashboard", color: "var(--c-primary)",
    description: "One-page summary of funds, donors, volunteers, partners and outreach for the period — ideal for board meetings and annual reports.",
    filters: [],
    async build(p) {
      const { w, a } = range(p, "paidAt");
      const don = await sql(`SELECT amount, email, campaignTitle, method, paidAt, createdAt FROM donations${where([...w, "status='paid'"])}`, a);
      const r2 = range(p); const apps = await sql(`SELECT kind, status, published FROM applications${where(r2.w)}`, r2.a);
      const msgs = await sql(`SELECT COUNT(*) n FROM messages${where(r2.w)}`, r2.a);
      const subs = await sql(`SELECT COUNT(*) n FROM subscribers${where(r2.w)}`, r2.a);
      const camp = await sql(`SELECT title, goal, raised, offlineRaised FROM campaigns ORDER BY raised DESC`);
      const total = don.reduce((s: number, d: any) => s + num(d.amount), 0);
      return {
        summary: [
          { label: "Funds raised", value: total, fmt: "inr" }, { label: "Donations", value: don.length, fmt: "num" },
          { label: "Unique donors", value: new Set(don.map((d: any) => d.email).filter(Boolean)).size, fmt: "num" },
          { label: "Volunteer applications", value: apps.filter((x: any) => x.kind === "volunteer").length, fmt: "num" },
          { label: "Partner requests", value: apps.filter((x: any) => x.kind === "partner").length, fmt: "num" },
          { label: "Internship applications", value: apps.filter((x: any) => x.kind === "internship").length, fmt: "num" },
          { label: "Messages received", value: num(msgs[0]?.n), fmt: "num" }, { label: "New subscribers", value: num(subs[0]?.n), fmt: "num" },
        ],
        charts: [
          { title: "Funds raised by month", fmt: "inr", rows: group(don, (d) => month(d.paidAt || d.createdAt), (d) => num(d.amount)).sort((x, y) => x.label.localeCompare(y.label)) },
          { title: "Funds by cause", fmt: "inr", rows: group(don, (d) => d.campaignTitle || "General Fund", (d) => num(d.amount)).slice(0, 8) },
          { title: "Applications by type", fmt: "num", rows: group(apps, (x) => x.kind) },
        ],
        columns: [{ key: "title", label: "Cause", wide: true }, { key: "goal", label: "Goal", fmt: "inr" }, { key: "raisedAll", label: "Raised", fmt: "inr" }, { key: "pct", label: "Progress", fmt: "pct" }],
        rows: camp.map((c: any) => { const raised = num(c.raised) + num(c.offlineRaised); return { title: c.title, goal: num(c.goal), raisedAll: raised, pct: num(c.goal) ? raised / num(c.goal) : 0 }; }),
      };
    },
  },
  {
    key: "donations", title: "Donations report", group: "Fundraising", icon: "IndianRupee", color: "var(--c-primary)",
    description: "Every donation with donor, cause, payment method, status and receipt number. Totals by month, cause and method.",
    filters: ["status", "method", "cause"], statusOptions: ["paid", "pending", "created", "failed", "refunded"],
    async build(p) {
      const { w, a } = range(p);
      if (p.status) { w.push("status = ?"); a.push(p.status); }
      if (p.method) { w.push("method = ?"); a.push(p.method); }
      if (p.cause) { w.push("COALESCE(campaignTitle,'General Fund') = ?"); a.push(p.cause); }
      if (p.q) { w.push("(name LIKE ? OR email LIKE ? OR receiptNo LIKE ?)"); a.push(...Array(3).fill(`%${p.q}%`)); }
      const rows = await sql(`SELECT * FROM donations${where(w)} ORDER BY id DESC LIMIT 10000`, a);
      const paid = rows.filter((r: any) => r.status === "paid");
      const total = paid.reduce((s: number, d: any) => s + num(d.amount), 0);
      return {
        summary: [
          { label: "Total received (paid)", value: total, fmt: "inr" }, { label: "Paid donations", value: paid.length, fmt: "num" },
          { label: "Average gift", value: paid.length ? Math.round(total / paid.length) : 0, fmt: "inr" },
          { label: "Pending verification", value: rows.filter((r: any) => r.status === "pending").reduce((s: number, d: any) => s + num(d.amount), 0), fmt: "inr" },
        ],
        charts: [
          { title: "Paid by month", fmt: "inr", rows: group(paid, (d) => month(d.paidAt || d.createdAt), (d) => num(d.amount)).sort((x, y) => x.label.localeCompare(y.label)) },
          { title: "By cause", fmt: "inr", rows: group(paid, (d) => d.campaignTitle || "General Fund", (d) => num(d.amount)).slice(0, 8) },
          { title: "By payment method", fmt: "inr", rows: group(paid, (d) => String(d.method || "").toUpperCase(), (d) => num(d.amount)) },
        ],
        columns: [{ key: "createdAt", label: "Date", fmt: "date" }, { key: "receiptNo", label: "Receipt" }, { key: "name", label: "Donor", wide: true }, { key: "email", label: "Email" }, { key: "phone", label: "Phone" }, { key: "campaignTitle", label: "Cause" }, { key: "method", label: "Method" }, { key: "status", label: "Status" }, { key: "amount", label: "Amount", fmt: "inr" }],
        rows: rows.map((r: any) => ({ ...r, campaignTitle: r.campaignTitle || "General Fund" })),
      };
    },
  },
  {
    key: "tax80g", title: "80G donation register", group: "Fundraising", icon: "FileCheck", color: "var(--c-secondary)",
    description: "Paid donations with receipt no., PAN and address — the details you need for Form 10BD / 80G filing.",
    filters: ["method"],
    async build(p) {
      const { w, a } = range(p, "paidAt"); w.push("status='paid'");
      if (p.method) { w.push("method = ?"); a.push(p.method); }
      const rows = await sql(`SELECT * FROM donations${where(w)} ORDER BY COALESCE(paidAt, createdAt) ASC LIMIT 10000`, a);
      const withPan = rows.filter((r: any) => r.pan);
      return {
        summary: [
          { label: "Total paid", value: rows.reduce((s: number, d: any) => s + num(d.amount), 0), fmt: "inr" }, { label: "Receipts issued", value: rows.length, fmt: "num" },
          { label: "With PAN", value: withPan.length, fmt: "num" }, { label: "Missing PAN", value: rows.length - withPan.length, fmt: "num" },
        ],
        charts: [],
        columns: [{ key: "paidAt", label: "Date", fmt: "date" }, { key: "receiptNo", label: "Receipt no." }, { key: "name", label: "Donor name", wide: true }, { key: "pan", label: "PAN" }, { key: "address", label: "Address", wide: true }, { key: "method", label: "Mode" }, { key: "amount", label: "Amount", fmt: "inr" }],
        rows,
      };
    },
  },
  {
    key: "donors", title: "Donor list", group: "Fundraising", icon: "Users", color: "var(--c-accent)",
    description: "Each donor once, with how many times and how much they gave, first and last gift — for thank-you calls and campaigns.",
    filters: [],
    async build(p) {
      const { w, a } = range(p, "paidAt"); w.push("status='paid'");
      const rows = await sql(`SELECT LOWER(COALESCE(NULLIF(email,''), name)) k, MAX(name) name, MAX(email) email, MAX(phone) phone, MAX(pan) pan, COUNT(*) gifts, SUM(amount) total, MIN(COALESCE(paidAt,createdAt)) first, MAX(COALESCE(paidAt,createdAt)) last FROM donations${where(w)} GROUP BY k ORDER BY total DESC LIMIT 10000`, a);
      const total = rows.reduce((s: number, d: any) => s + num(d.total), 0);
      return {
        summary: [{ label: "Donors", value: rows.length, fmt: "num" }, { label: "Total given", value: total, fmt: "inr" }, { label: "Repeat donors", value: rows.filter((r: any) => num(r.gifts) > 1).length, fmt: "num" }, { label: "Average per donor", value: rows.length ? Math.round(total / rows.length) : 0, fmt: "inr" }],
        charts: [{ title: "Top donors", fmt: "inr", rows: rows.slice(0, 8).map((r: any) => ({ label: r.name, value: num(r.total) })) }],
        columns: [{ key: "name", label: "Donor", wide: true }, { key: "email", label: "Email" }, { key: "phone", label: "Phone" }, { key: "pan", label: "PAN" }, { key: "gifts", label: "Gifts", fmt: "num" }, { key: "first", label: "First gift", fmt: "date" }, { key: "last", label: "Last gift", fmt: "date" }, { key: "total", label: "Total", fmt: "inr" }],
        rows,
      };
    },
  },
  {
    key: "campaigns", title: "Causes progress", group: "Fundraising", icon: "HandHeart", color: "var(--c-highlight)",
    description: "Goal, amount raised (online + offline), progress and number of donations for every cause.",
    filters: [],
    async build(p) {
      const { w, a } = range(p, "paidAt"); w.push("status='paid'");
      const counts = await sql(`SELECT campaignId, COUNT(*) n, SUM(amount) s FROM donations${where(w)} GROUP BY campaignId`, a);
      const cm = new Map(counts.map((c: any) => [Number(c.campaignId), c]));
      const camp = await sql(`SELECT * FROM campaigns ORDER BY id`);
      const rows = camp.map((c: any) => { const raised = num(c.raised) + num(c.offlineRaised); const k: any = cm.get(Number(c.id)) || {}; return { title: c.title, category: c.category, goal: num(c.goal), online: num(c.raised), offline: num(c.offlineRaised), raised, pct: num(c.goal) ? raised / num(c.goal) : 0, gifts: num(k.n), period: num(k.s), endDate: c.endDate }; });
      return {
        summary: [{ label: "Causes", value: rows.length, fmt: "num" }, { label: "Total goal", value: rows.reduce((s, r) => s + r.goal, 0), fmt: "inr" }, { label: "Total raised", value: rows.reduce((s, r) => s + r.raised, 0), fmt: "inr" }, { label: "Raised in period", value: rows.reduce((s, r) => s + r.period, 0), fmt: "inr" }],
        charts: [{ title: "Raised per cause", fmt: "inr", rows: rows.map((r) => ({ label: r.title, value: r.raised })).sort((x, y) => y.value - x.value) }],
        columns: [{ key: "title", label: "Cause", wide: true }, { key: "category", label: "Category" }, { key: "goal", label: "Goal", fmt: "inr" }, { key: "online", label: "Online", fmt: "inr" }, { key: "offline", label: "Offline", fmt: "inr" }, { key: "pct", label: "Progress", fmt: "pct" }, { key: "gifts", label: "Gifts (period)", fmt: "num" }, { key: "period", label: "Raised (period)", fmt: "inr" }],
        rows,
      };
    },
  },
  {
    key: "volunteers", title: "Volunteer report", group: "People", icon: "HeartHandshake", color: "var(--c-secondary)",
    description: "All volunteer applications with city, mode, availability, interests and skills. Includes full profile pages in the PDF.",
    filters: ["status", "approved"], statusOptions: APP_STATUS,
    async build(p) {
      const rows = (await applications("volunteer", p)).map((r) => ({ ...r,
        qualification: pick(r.d, /highest qualification/i), mode: pick(r.d, /mode of volunteering/i), availability: pick(r.d, /^availability/i),
        commitment: pick(r.d, /time commitment/i), interests: pick(r.d, /area\(s\) of interest/i), skills: pick(r.d, /key skills/i) }));
      return {
        summary: appSummary(rows),
        charts: [{ title: "By city", fmt: "num", rows: group(rows, (r) => r.city).slice(0, 8) }, { title: "Mode of volunteering", fmt: "num", rows: group(rows, (r) => r.mode) }, { title: "Areas of interest", fmt: "num", rows: group(rows.flatMap((r) => String(r.interests).split(/,\s*/).filter(Boolean).map((i) => ({ i }))), (x) => x.i).slice(0, 8) }],
        columns: [{ key: "createdAt", label: "Date", fmt: "date" }, { key: "name", label: "Name", wide: true }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" }, { key: "city", label: "City" }, { key: "qualification", label: "Qualification" }, { key: "mode", label: "Mode" }, { key: "availability", label: "Availability" }, { key: "interests", label: "Interests", wide: true }, { key: "status", label: "Status" }, { key: "published", label: "On website", fmt: "bool" }],
        rows, cards: profileCards(rows),
      };
    },
  },
  {
    key: "partners", title: "Partner report", group: "People", icon: "Handshake", color: "var(--c-highlight)",
    description: "Partnership / CSR requests with organisation type, contact person, collaboration type and duration. Full profiles in the PDF.",
    filters: ["status", "approved"], statusOptions: APP_STATUS,
    async build(p) {
      const rows = (await applications("partner", p)).map((r) => ({ ...r,
        org: r.organization || pick(r.d, /name of organization/i), orgType: pick(r.d, /type of organization/i), contact: r.name, designation: pick(r.d, /designation/i),
        collab: pick(r.d, /type of collaboration/i), duration: pick(r.d, /proposed duration/i), website: pick(r.d, /website/i), place: r.city || pick(r.d, /city, state/i) }));
      return {
        summary: appSummary(rows),
        charts: [{ title: "Organisation type", fmt: "num", rows: group(rows, (r) => r.orgType) }, { title: "Type of collaboration", fmt: "num", rows: group(rows.flatMap((r) => String(r.collab).split(/,\s*/).filter(Boolean).map((i) => ({ i }))), (x) => x.i).slice(0, 8) }],
        columns: [{ key: "createdAt", label: "Date", fmt: "date" }, { key: "org", label: "Organisation", wide: true }, { key: "orgType", label: "Type" }, { key: "contact", label: "Contact person" }, { key: "designation", label: "Designation" }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" }, { key: "place", label: "Location" }, { key: "collab", label: "Collaboration", wide: true }, { key: "duration", label: "Duration" }, { key: "status", label: "Status" }, { key: "published", label: "Logo on website", fmt: "bool" }],
        rows, cards: profileCards(rows.map((r) => ({ ...r, name: r.org || r.name, role: r.orgType }))),
      };
    },
  },
  {
    key: "interns", title: "Internship report", group: "People", icon: "GraduationCap", color: "var(--c-primary)",
    description: "Internship applications with course, institution, focus areas, mode, duration and start date.",
    filters: ["status", "approved"], statusOptions: APP_STATUS,
    async build(p) {
      const rows = (await applications("internship", p)).map((r) => ({ ...r,
        course: pick(r.d, /current course/i), institution: pick(r.d, /name of university/i), focus: pick(r.d, /preferred focus/i), mode: pick(r.d, /preferred mode/i), duration: pick(r.d, /preferred duration/i), start: pick(r.d, /tentative start/i) }));
      return {
        summary: appSummary(rows),
        charts: [{ title: "Preferred mode", fmt: "num", rows: group(rows, (r) => r.mode) }, { title: "Duration", fmt: "num", rows: group(rows, (r) => r.duration) }],
        columns: [{ key: "createdAt", label: "Date", fmt: "date" }, { key: "name", label: "Name", wide: true }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" }, { key: "course", label: "Course" }, { key: "institution", label: "Institution", wide: true }, { key: "focus", label: "Focus areas", wide: true }, { key: "mode", label: "Mode" }, { key: "duration", label: "Duration" }, { key: "start", label: "Start" }, { key: "status", label: "Status" }],
        rows, cards: profileCards(rows),
      };
    },
  },
  {
    key: "careers", title: "Job applications report", group: "People", icon: "Briefcase", color: "var(--c-accent)",
    description: "Career applications with position, qualification, experience, joining date and expected honorarium.",
    filters: ["status"], statusOptions: APP_STATUS,
    async build(p) {
      const rows = (await applications("career", p)).map((r) => ({ ...r,
        position: pick(r.d, /specific position/i, /position category/i), qualification: pick(r.d, /highest qualification/i), experience: pick(r.d, /total work experience/i), joining: pick(r.d, /earliest joining/i), salary: pick(r.d, /expected honorarium/i), engagement: pick(r.d, /nature of engagement/i) }));
      return {
        summary: appSummary(rows),
        charts: [{ title: "By position", fmt: "num", rows: group(rows, (r) => r.position).slice(0, 8) }],
        columns: [{ key: "createdAt", label: "Date", fmt: "date" }, { key: "name", label: "Name", wide: true }, { key: "position", label: "Position", wide: true }, { key: "phone", label: "Phone" }, { key: "email", label: "Email" }, { key: "qualification", label: "Qualification" }, { key: "experience", label: "Experience (yrs)" }, { key: "engagement", label: "Engagement" }, { key: "joining", label: "Joining" }, { key: "status", label: "Status" }],
        rows, cards: profileCards(rows),
      };
    },
  },
  {
    key: "messages", title: "Contact messages", group: "Engagement", icon: "Mail", color: "var(--c-secondary)",
    description: "Every enquiry received through the contact form, with read/unread status.",
    filters: [],
    async build(p) {
      const { w, a } = range(p);
      const rows = await sql(`SELECT * FROM messages${where(w)} ORDER BY id DESC LIMIT 10000`, a);
      return {
        summary: [{ label: "Messages", value: rows.length, fmt: "num" }, { label: "Unread", value: rows.filter((r: any) => !r.isRead).length, fmt: "num" }],
        charts: [{ title: "Messages by month", fmt: "num", rows: group(rows, (r) => month(r.createdAt)).sort((x, y) => x.label.localeCompare(y.label)) }],
        columns: [{ key: "createdAt", label: "Date", fmt: "date" }, { key: "name", label: "Name" }, { key: "email", label: "Email" }, { key: "phone", label: "Phone" }, { key: "subject", label: "Subject" }, { key: "message", label: "Message", wide: true }, { key: "isRead", label: "Read", fmt: "bool" }],
        rows,
      };
    },
  },
  {
    key: "subscribers", title: "Newsletter subscribers", group: "Engagement", icon: "BellRing", color: "var(--c-highlight)",
    description: "Everyone on your mailing list, with join date and status.",
    filters: [],
    async build(p) {
      const { w, a } = range(p);
      const rows = await sql(`SELECT * FROM subscribers${where(w)} ORDER BY id DESC LIMIT 20000`, a);
      return {
        summary: [{ label: "Subscribers", value: rows.length, fmt: "num" }, { label: "Active", value: rows.filter((r: any) => r.active).length, fmt: "num" }],
        charts: [{ title: "New subscribers by month", fmt: "num", rows: group(rows, (r) => month(r.createdAt)).sort((x, y) => x.label.localeCompare(y.label)) }],
        columns: [{ key: "createdAt", label: "Joined", fmt: "date" }, { key: "name", label: "Name" }, { key: "email", label: "Email", wide: true }, { key: "active", label: "Active", fmt: "bool" }],
        rows,
      };
    },
  },
];
export const REPORT_MAP = Object.fromEntries(REPORTS.map((r) => [r.key, r]));

export function periodLabel(p: Params) {
  const f = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  if (p.from && p.to) return `${f(p.from)} – ${f(p.to)}`;
  if (p.from) return `From ${f(p.from)}`;
  if (p.to) return `Up to ${f(p.to)}`;
  return "All time";
}

export async function runReport(key: string, p: Params): Promise<Report | null> {
  const d = REPORT_MAP[key];
  if (!d) return null;
  const r = await d.build(p);
  return { title: d.title, period: periodLabel(p), ...r };
}

export async function causeOptions() {
  return (await sql(`SELECT DISTINCT COALESCE(campaignTitle,'General Fund') t FROM donations ORDER BY t`)).map((r: any) => String(r.t));
}

export function paramsFrom(sp: URLSearchParams | Record<string, string | undefined>): Params {
  const g = (k: string) => (sp instanceof URLSearchParams ? sp.get(k) : sp[k]) || undefined;
  const d = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);
  return { from: d(g("from")), to: d(g("to")), status: g("status"), method: g("method"), cause: g("cause"), approved: g("approved"), q: g("q")?.slice(0, 100), id: g("id") };
}

/** Format a cell for CSV / PDF / screen. */
export function fmtCell(v: any, fmt?: Col["fmt"]) {
  if (v == null || v === "") return "";
  if (fmt === "inr") return "₹" + Number(v).toLocaleString("en-IN");
  if (fmt === "num") return Number(v).toLocaleString("en-IN");
  if (fmt === "pct") return Math.round(Number(v) * 100) + "%";
  if (fmt === "bool") return v && v !== "0" ? "Yes" : "No";
  if (fmt === "date") { const s = String(v).slice(0, 10); const d = new Date(s + "T00:00:00"); return isNaN(+d) ? s : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }); }
  return String(v);
}
