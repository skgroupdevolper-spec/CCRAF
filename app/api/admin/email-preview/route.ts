import { renderMail, templateExtras, DEFAULT_TEMPLATES, type TemplateKey } from "@/lib/mail";
import { getSettings } from "@/lib/settings";

// Admin-only (protected by proxy.ts): shows how each email looks, with sample data.
const SAMPLE: Record<string, Record<string, any>> = {
  donation: { name: "Priya Sharma", amount: "2,500", cause: "Mental Health & Career Guidance Mission", receiptNo: "CCRAF-2026-0042", receiptUrl: "/donate" },
  donationPending: { name: "Priya Sharma", amount: "1,000", method: "upi", utr: "412345678901" },
  contact: { name: "Rahul Verma", subject: "School workshop", message: "Hello! We'd love to host a mental-health session at our school in Sanganer next month.\nPlease let me know the process." },
  application: { name: "Anjali Meena", kind: "volunteer", summary: [["City", "Jaipur, Rajasthan"], ["Qualification", "MA Psychology"], ["Mode", "Hybrid"], ["Availability", "Weekends"]] },
  subscribe: { name: "", email: "friend@example.com" },
};

export async function GET(req: Request) {
  const key = (new URL(req.url).searchParams.get("key") || "donation") as TemplateKey | "admin";
  const s = await getSettings();
  const t: any = s.email.templates;
  let html: string;
  if (key === "admin") {
    html = await renderMail("<p>A new donation has been received — the donor left a message for the Donor Wall that needs your approval.</p>", {}, {
      admin: true, hero: { emoji: "💛", title: "New donation ₹2,500 from Priya Sharma" }, cta: { label: "Open in admin", url: "/admin/r/donations" },
      details: { rows: [["Donor", "Priya Sharma"], ["Email", "priya@example.com"], ["Amount", "₹2,500"], ["Cause", "Mental Health Mission"], ["Method", "razorpay"], ["Message", "Keep up the wonderful work!"]] },
    });
  } else {
    const v = SAMPLE[key] || SAMPLE.donation;
    html = await renderMail(t[key + "Body"] || DEFAULT_TEMPLATES[key + "Body"] || "", v, templateExtras(key as TemplateKey, v));
  }
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
