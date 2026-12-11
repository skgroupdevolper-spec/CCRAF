import type { Client } from "@libsql/client";
import bcrypt from "bcryptjs";
import { IMG } from "./defaults";
import { syncContent } from "./content-sync";

// Content taken from ccraf.com where available; anything marked (sample)/demo is placeholder to edit in Admin.
const today = new Date().toISOString().slice(0, 10);

const programs = [
  {
    title: "Mental Health & Psychosocial Support", slug: "mental-health-psychosocial-support", icon: "Brain", color: "#7c3aed",
    image: IMG("2025/12/Gemini_Generated_Image_zcsd0wzcsd0wzcsd.png"),
    summary: "Counselling, psycho-education, awareness campaigns, life skills and community interventions to reduce stigma around mental health.",
    highlights: ["Psycho-education sessions in schools & colleges", "Life-skills workshops on stress, anxiety & self-esteem", "Orientation for teachers and parents", "Referral links to mental-health professionals"],
    content: "<h2>Why it matters</h2><p>Mental health is the foundation of learning, relationships and livelihoods. Yet in many schools and communities it is still surrounded by silence and stigma. CCRAF brings simple, practical psycho-education to students, teachers, parents and young people so that asking for help becomes normal.</p><h3>What we do</h3><ul><li>Psycho-education sessions for students in schools and colleges</li><li>Life-skills workshops on managing stress and anxiety, building self-esteem and decision making</li><li>Orientation sessions for teachers and parents</li><li>Referral linkages with mental-health professionals and clinics</li></ul><h3>Who we work with</h3><p>Students, teachers, parents and young people in the community.</p>",
  },
  {
    title: "Women's Empowerment & Gender Justice", slug: "womens-empowerment-gender-justice", icon: "HeartHandshake", color: "#db2777",
    image: IMG("2025/12/IMG_1619.JPG-scaled.jpeg"),
    summary: "Skill development, leadership, counselling, and work against discrimination and gender-based violence.",
    highlights: ["Rights-awareness sessions", "GBV prevention & support", "Tailoring & stitching skills", "Women's leadership circles (Naari Samvad)"],
    content: "<h2>Equal voice, equal opportunity</h2><p>We address gender inequality, violence, economic dependence and harmful social norms through rights-awareness sessions, prevention of gender-based violence, counselling and livelihood skills that help women stand on their own feet.</p><ul><li>Rights awareness and legal literacy</li><li>Gender-based violence prevention and support</li><li>Skill development such as tailoring and stitching</li><li>Leadership and self-help group strengthening</li></ul>",
  },
  {
    title: "Youth & Life Skills Education", slug: "youth-life-skills-education", icon: "GraduationCap", color: "#0d9488",
    image: IMG("2026/01/IMG_0327.JPG-scaled.jpg"),
    summary: "Life skills, career guidance, leadership and capacity building for students in schools and colleges.",
    highlights: ["Emotional regulation & resilience", "Communication & problem solving", "Digital wellbeing", "Career guidance & peer educators"],
    content: "<h2>Future-ready youth</h2><p>We work with school and college youth to build emotional regulation, resilience, communication, problem-solving, digital wellbeing and career readiness through interactive workshops and trained peer educators.</p>",
  },
  {
    title: "Community Resilience & Livelihoods", slug: "community-resilience-livelihoods", icon: "Sprout", color: "#16a34a",
    image: IMG("2025/12/Screenshot-2026-03-20-155923.png"),
    summary: "Livelihood support, entrepreneurship, preparedness and local partnerships so families can cope with crises.",
    highlights: ["Community group capacity building", "Skill-building & micro-entrepreneurship", "Disaster & climate preparedness", "Local partnerships"],
    content: "<h2>Stronger together</h2><p>We help families and communities cope with economic, health and climate shocks by strengthening community groups, building skills and supporting micro-enterprises.</p>",
  },
  {
    title: "Advocacy, Training & Research", slug: "advocacy-training-research", icon: "Megaphone", color: "#f97316",
    image: IMG("2025/12/Research.png"),
    summary: "Workshops, training, campaigns, research and rights-based policy engagement.",
    highlights: ["School mental-health policy advocacy", "Training for teachers, frontline workers & NGO staff", "Campaigns on gender-based violence", "Field research & documentation"],
    content: "<h2>Changing systems</h2><p>Our policy and systems-level work includes advocacy on school mental-health policy and gender-based violence, along with training modules for teachers, frontline workers and NGO staff.</p>",
  },
];

const campaigns = [
  { title: "Donate for Slum Children Education", slug: "slum-children-education", category: "Education", image: IMG("2026/05/IMG_9031-scaled.jpg"), goal: 500000, impactNote: "₹1,000 provides a school kit for 2 children", summary: "Help children from Jaipur's slum communities stay in school with books, uniforms, learning support and counselling." },
  { title: "Support a Greener Tomorrow", slug: "greener-tomorrow", category: "Environment", image: IMG("2026/01/Gemini_Generated_Image_dk2t2kdk2t2kdk2t-9.png"), goal: 200000, impactNote: "₹500 plants and protects 5 saplings", summary: "Plantation drives, eco-clubs in schools and awareness on climate resilience for a sustainable future." },
  { title: "Elderly Care and Support", slug: "elderly-care-support", category: "Elderly", image: IMG("2025/12/Old-age-1-400x300.png"), goal: 300000, impactNote: "₹2,500 supports an elder's medicines for a month", summary: "Companionship, health check-ups, medicines and dignity for senior citizens who live alone." },
  { title: "Help in Suffering – Feed a Child", slug: "help-in-suffering", category: "Nutrition", image: IMG("2026/05/IMG_8766-400x300.jpg"), goal: 250000, impactNote: "₹1,200 feeds a child nutritious meals for a month", summary: "Nutritious meals and emergency relief for children and families facing hunger and hardship." },
  { title: "Threads of Change – Women Skill Development", slug: "threads-of-change", category: "Women", image: IMG("2025/12/Gemini_Generated_Image_vztm2bvztm2bvztm.png"), goal: 400000, impactNote: "₹5,000 sponsors a woman's full tailoring course", summary: "Tailoring & stitching training that turns skills into steady income and confidence for women." },
  { title: "Animal Help", slug: "animal-help", category: "Animal welfare", image: IMG("2026/05/Screenshot-2026-03-20-155619.png"), goal: 100000, impactNote: "₹500 provides food & first aid for a stray animal", summary: "Food, first-aid and shelter support for injured and stray animals in our communities." },
];

export async function seedIfEmpty(db: Client) {
  const n = await db.execute(`SELECT COUNT(*) as n FROM users`);
  if (Number((n.rows[0] as any).n) > 0) return syncContent(db);

  const ins = async (table: string, row: Record<string, any>) => {
    const keys = Object.keys(row);
    await db.execute({
      sql: `INSERT INTO ${table} (${keys.map((k) => `"${k}"`).join(",")}) VALUES (${keys.map(() => "?").join(",")})`,
      args: keys.map((k) => {
        const v = row[k];
        if (typeof v === "boolean") return v ? 1 : 0;
        if (Array.isArray(v) || (v && typeof v === "object")) return JSON.stringify(v);
        return v ?? null;
      }),
    });
  };

  const email = process.env.ADMIN_EMAIL || "admin@ccraf.com";
  const pass = process.env.ADMIN_PASSWORD || "Admin@12345";
  await ins("users", { name: "Administrator", email, role: "admin", passwordHash: await bcrypt.hash(pass, 10) });

  for (const [i, p] of programs.entries()) await ins("programs", { ...p, sortOrder: i, published: true });
  for (const [i, c] of campaigns.entries())
    await ins("campaigns", { ...c, content: `<p>${c.summary}</p><p>Your contribution is used directly in the field and reported transparently. Every donor receives an instant 80G receipt.</p>`, raised: 0, offlineRaised: 0, suggestedAmounts: ["500", "1000", "2500", "5000"], featured: i < 3, active: true, sortOrder: i });

  for (const [name, color] of [["Advocacy, Training & Research", "#f97316"], ["Community Resilience & Livelihoods", "#16a34a"], ["Youth & Life Skills Education", "#0d9488"], ["Women's Empowerment & Gender Justice", "#db2777"], ["Mental Health & Psychosocial Support", "#7c3aed"]])
    await ins("categories", { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""), type: "post", color });
  for (const name of ["Education", "Environment", "Elderly", "Nutrition", "Women", "Animal welfare"])
    await ins("categories", { name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), type: "cause", color: "#0d9488" });

  for (const p of programs)
    await ins("posts", { title: p.title, slug: p.slug, category: p.title, excerpt: p.summary, cover: p.image, content: p.content, author: "CCRAF Team", tags: ["CCRAF", "Rajasthan"], featured: false, published: true, publishedAt: "2025-12-10" });

  const events = [
    { title: "नारी संवाद (Naari Samvad)", slug: "naari-samvad", image: IMG("2025/12/Naari-sanwad11-400x300.png"), summary: "Community dialogues with women on rights, wellbeing, safety and self-reliance.", location: "Jaipur", kind: "project" },
    { title: "Mental Health & Career Guidance Mission", slug: "mental-health-career-guidance-mission", image: IMG("2026/05/IMG_8766-400x300.jpg"), summary: "School-based sessions combining mental-health awareness with career guidance for students.", location: "Jaipur, Dausa, Sawai Madhopur", kind: "project" },
    { title: "Resilient Communities, Sustainable Futures", slug: "resilient-communities-sustainable-futures", image: IMG("2025/12/Old-age-1-400x300.png"), summary: "Community resilience, elderly care and sustainable livelihood activities.", location: "Rajasthan", kind: "project" },
    { title: "Threads of Change: Women Skill Development Initiative", slug: "threads-of-change", image: IMG("2025/12/Gemini_Generated_Image_vztm2bvztm2bvztm.png"), summary: "Tailoring and stitching training for women to build income and confidence.", location: "Jaipur", kind: "project" },
  ];
  for (const [i, e] of events.entries())
    await ins("events", { ...e, date: new Date(Date.now() - i * 20 * 864e5).toISOString().slice(0, 10), content: `<p>${e.summary}</p>`, gallery: [e.image], published: true });

  const stats = [
    ["Children, youth, students & families impacted", 25000, "+", "Users"],
    ["Villages, schools & slum communities reached", 350, "+", "School"],
    ["Impactful projects implemented", 40, "+", "FolderKanban"],
    ["Districts across Rajasthan", 12, "+", "Map"],
  ];
  for (const [i, [label, value, suffix, icon]] of stats.entries())
    await ins("stats", { label, value, suffix, icon, sortOrder: i, detail: "Demo figure — update in Admin → Impact Numbers." });

  for (const [i, [name, logo]] of [["Desire Foundation", ""], ["National Health Mission", ""], ["Rajasthan Education Department", ""], ["WCD, Rajasthan", ""]].entries())
    await ins("partners", { name, logo, url: "", sortOrder: i });

  for (const [i, url] of ["2026/05/IMG_9031-scaled.jpg", "2026/05/IMG_8766-400x300.jpg", "2025/12/Naari-sanwad11-400x300.png", "2026/01/IMG_0327.JPG-scaled.jpg", "2025/12/IMG_1619.JPG-scaled.jpeg", "2025/12/Research.png"].entries())
    await ins("gallery", { title: `Field moment ${i + 1}`, kind: "image", url: IMG(url), album: "Field", caption: "", date: today });
  await ins("gallery", { title: "CCRAF on YouTube", kind: "video", url: "https://www.youtube.com/@centreforcraf", album: "Videos", caption: "Watch 400+ videos from our sessions", date: today });

  for (const [i, [q, a]] of [
    ["Is my donation eligible for tax exemption?", "Yes. Donations to CCRAF are eligible for deduction under Section 80G. Enter your PAN while donating to receive an 80G receipt."],
    ["Which payment methods are accepted?", "UPI (GPay, PhonePe, Paytm, BHIM), debit/credit cards, net banking and wallets via Razorpay, plus direct bank transfer."],
    ["Will I get a receipt?", "An e-receipt is generated instantly and emailed to you. You can also download it from the thank-you page."],
    ["How can I volunteer?", "Fill in the volunteer form on the Get Involved page and our team will contact you."],
  ].entries()) await ins("faqs", { question: q, answer: a, sortOrder: i });

  await ins("announcements", { title: "Mental Health & Career Guidance Mission is live!", message: "Our team is visiting schools across Rajasthan this month. Support a session for ₹2,500.", image: IMG("2026/05/IMG_8766-400x300.jpg"), display: "popup", ctaText: "Support now", ctaUrl: "/donate", color: "#f97316", active: true, pushNow: false, emailSubscribers: false });
  await ins("announcements", { title: "80G tax benefit on all donations · Donate via UPI in seconds", message: "", display: "ticker", ctaText: "Donate", ctaUrl: "/donate", color: "#0d9488", active: true, pushNow: false, emailSubscribers: false });

  await ins("notifications", { title: "Welcome to the new CCRAF website", body: "Follow this page for live updates, new campaigns and field stories.", link: "/", audience: "public", kind: "info", isRead: false });
  await syncContent(db);
}
