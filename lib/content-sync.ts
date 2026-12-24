import type { Client, InValue } from "@libsql/client";
import { IMG } from "./defaults";
import { SYSTEM_PAGES, BEST_PRACTICES } from "./system-pages";
import { v3 } from "./content-v3";
import { TEAM_PHOTOS } from "./team-photos";

// Versioned content upgrades. Runs on startup; safe to run many times.
// - Adds any missing pages; refreshes pages the admin has never edited.
// - Replaces "(sample)" placeholders with CCRAF's real team, testimonials and documents.
const VERSION = 15;

const T = (name: string, role: string, groupName: string, bio: string) => ({ name, role, groupName, bio });
export const TEAM = [
  T("Ram Sharma", "Founder & Director · MSW, MJMC", "Founder", "Former journalist who founded CCRAF and built a women-focused clothing enterprise in Sanganer."),
  T("Dr. Ganesh Narayan Choudhary", "Co-founder & Director · Ph.D. (Social Work), MSW, UGC-JRF & NET", "Founder", "Over a decade of research, teaching and counselling with a focus on psychosocial work and disaster risk reduction."),
  T("Prof. Olive Peacock (Retd.)", "Sr. Advisor · M.A. Political Science, University of Rajasthan", "Advisory Team", "Former academic at the Centre of South Asia Studies, University of Rajasthan; author of two books, editor of several more and of 20+ research papers."),
  T("Dr. Subhasis Bhadra", "Sr. Advisor · Ph.D. Psychiatric Social Work, NIMHANS", "Advisory Team", "Professor and Head, Department of Psychosocial Support in Disaster Management, NIMHANS Bengaluru; disaster-response work across India and Asia since 2001."),
  T("Dr. Rajeev M.M", "Sr. Advisor · MA, MSW, Ph.D.", "Advisory Team", "Associate Professor of Social Work, Central University of Rajasthan; expert in disaster management and community development; President, SEVA India."),
  T("Dr. Rajendra Rao", "Sr. Advisor · Kathak & Tabla exponent", "Advisory Team", "Jaipur-based Kathak exponent, folk-dance choreographer and cultural educator with 38+ years of experience."),
  T("Dr. Sudheer Kumar Singh", "Sr. Advisor · Ph.D. Computer Science & Engineering", "Advisory Team", "Associate Professor, Galgotias University, with 15+ years of teaching and research, patents and Scopus-indexed publications."),
  T("Sh. J.R. Sharan", "Senior Advisor · Child rights activist", "Advisory Team", "25+ years in child protection, rescue and rehabilitation; former Child Welfare Committee member, Delhi."),
  T("Deepak Ameta", "Chief Advisor · IT & communication", "Core Team", "Advises on digital systems, communication and outreach."),
  T("Anamika Chakravarty", "Project Coordinator – Psycho-education & Life Skills", "Core Team", "Psychology professional with 5+ years in school counselling and student well-being."),
  T("Ashish Vaishnav", "Social Media & Community Coordinator", "Core Team", "Manages CCRAF's online presence, design, video and awareness campaigns."),
  T("Shyam Sunder Sharma", "Administration Officer · B.Com.", "Core Team", "Office administration, documentation and compliance."),
  T("Shakti Singh", "Multi-Tasking Staff · B.A.", "Core Team", "Operational, logistical and field support."),
  T("Jahid Akhter Sheikh", "Resource Person", "Resource Person", "Development professional with 11+ years across government, nonprofit and CSR; Director of Social Impact, WE HUB Foundation."),
  T("Dr. Neha Tanwar", "Resource Person · Ph.D. Criminal Psychology", "Resource Person", "Assistant Professor of Psychology, IILM University; experience in prisons, de-addiction and victim counselling."),
  T("Dr. Harish Samaria", "Resource Person · Disaster Management & Geography", "Resource Person", "Assistant Professor of Geography; led heatwave, flood and early-warning action plans for Rajasthan."),
  T("Dr. Raj Sikandar Meena", "Resource Person · Ph.D. Psychology", "Resource Person", "Government counsellor in Delhi; trains on mental health and life skills."),
  T("Ms. Rinku Kumari", "Resource Person · Agriculture & Psychology", "Resource Person", "Agriculture counsellor for PM SHRI schools in Delhi, focused on organic farming and nutrition gardens."),
  T("Dr. Prem Raj Meena", "Resource Person · Ph.D. Microbiology", "Resource Person", "Assistant Professor of Biotechnology, Delhi Technological University; researches antimicrobial resistance."),
  T("Karishma Choudhary", "Resource Person · Remote Sensing & GIS", "Resource Person", "Geospatial scientist in disaster risk reduction; former Young Professional at NIDM."),
  T("Dr. Ranjana Singh", "Consultant · Ph.D. Economics (BHU)", "Resource Person", "Associate Professor of Economics, Sharda University; public finance and climate economics."),
  T("Rajeev Kumar Verma", "Resource Person · MSW, UGC-NET, JRF", "Resource Person", "Child Welfare Committee member (East Delhi); expert in child protection and juvenile justice."),
  T("Archana Rathore", "Resource Person · M.A., B.Ed.", "Resource Person", "Educator and holistic healing practitioner."),
  T("Krishna Kumari Kuldeep", "Resource Person · Psychology, JECRC University", "Resource Person", "Assistant Professor of Psychology; workplace mental health and resilience."),
  T("Annu Sharma", "Resource Person · M.A. Sociology", "Resource Person", "Guidance and counselling, youth development and women's issues."),
  T("Arvind Kavia", "Resource Person · GIS Expert", "Resource Person", "15 years in GIS with Rajasthan's Watershed Development department; former NIDM consultant."),
  T("Jaydev Ameta", "Resource Person · B.Com., MSc (Newcastle University)", "Resource Person", "Auditing, accounting and business consulting; supports programme planning and governance."),
  T("Dr. Bhanwar Singh Choudhary", "Resource Person · Ph.D. Pharmacy", "Resource Person", "Assistant Professor, Swami Rama Himalayan University; drug-discovery researcher."),
  T("Dr. Mohammed Aamir", "Resource Person · Ph.D. Social Work", "Resource Person", "6+ years in development research, monitoring & evaluation and community-based research."),
  T("Dr. Shahnawaz Ahmad", "Resource Person · Rural Health & Livelihoods", "Resource Person", "Executive Director, Centre for Rural Health and Livelihood Research."),
  T("Rinku Kumar Meena", "Resource Person · Media & Digital Storytelling", "Resource Person", "Photographer, cinematographer and video editor on 50+ productions."),
  T("Dr. Lucky Ahuja", "Resource Person · Ph.D. Psychology", "Resource Person", "Assistant Professor of Psychology, HJU Jaipur; author of psychology texts."),
  T("Ms. Jaya Rai", "Resource Person · Environmental Science, Geology & Geoinformatics", "Resource Person", "Junior Consultant at NIDM; disaster risk, climate resilience and GIS."),
];

// Short summaries of the testimonials published on ccraf.com/our-stories — paste the full text in Admin → Testimonials.
export const TESTIMONIALS = [
  ["Smt. Alka Patwal", "Headmistress, Govt. Primary School, Gurjron Ki Talai, Sanganer", "Found the Mental Health & Happiness Workshop engaging and meaningful for students, with interactive activities throughout."],
  ["Shri Pal Kumawat", "Social Worker", "Appreciated CCRAF's internship programme for educating and supporting children in slum communities."],
  ["Prof. Olive Peacock", "Professor (Retd.), University of Rajasthan, Jaipur", "Described the Mental Health Awareness & Counselling Program at Prem Niketan Ashram, Jaipur as heartwarming and inspiring."],
  ["Shri Mahendra Singh Prajapat", "Senior Teacher, Govt. Upper Primary School, Manohariyawala, Sanganer", "Thanked CCRAF for a well-planned 77th Republic Day celebration for students and parents."],
  ["Mrs. Indira Kashyap", "Headmistress, Govt. Upper Primary School, Manohariyawala, Sanganer", "Said the Mental Health & Happiness Workshop was meaningful and beneficial for her students."],
  ["Shri Ramroop Meena", "Vice Principal, PM SHRI Jawahar Navodaya Vidyalaya, Dausa", "Called the Career Guidance & Counselling Program informative and inspiring for students."],
  ["Shri Kheru Ram", "Headmaster, Mahatma Gandhi Govt. School, Kalwad Khurd, Jaipur", "Found the Interactive Life Skills & Counselling Session engaging, joyful and inspiring."],
  ["Shri Rajendra Sharma", "Principal, Tagore Sr. Sec. School, Bonli, Sawai Madhopur", "Thanked CCRAF for a meaningful Youth Awareness & Health Session under National Health Mission Rajasthan."],
  ["Ms. Dimple Jain", "Senior Teacher, Mahatma Gandhi Govt. School, Saypura, Jaipur", "Called the Career Guidance and Mental Health & Happiness session impactful and thoughtfully designed."],
];

const DOCS = [
  { title: "CCRAF Newsletter — Dec 2025 to Mar 2026", kind: "Newsletter", summary: "Highlights from our programmes, December 2025 – March 2026.", cover: IMG("2025/12/Naari-sanwad11-400x300.png"), fileUrl: IMG("2026/11/CCRAF-DEC2025-MARCH2026.pdf"), date: "2026-03-31" },
  { title: "CCRAF Newsletter — Apr to Jun 2026", kind: "Newsletter", summary: "Highlights from our programmes, April – June 2026.", cover: IMG("2026/05/IMG_8766-400x300.jpg"), fileUrl: IMG("2026/11/CCRAF-APRIL-JUNE2026.pdf"), date: "2026-06-30" },
  { title: "Certificate 12A", kind: "Certificate", summary: "Registration under Section 12A of the Income Tax Act.", cover: "", fileUrl: IMG("2026/05/12-A.pdf"), date: "2025-12-01" },
  { title: "Certificate 80G", kind: "Certificate", summary: "Donations eligible for deduction under Section 80G.", cover: "", fileUrl: IMG("2026/05/80-G.pdf"), date: "2025-12-01" },
  { title: "Certificate CSR-1", kind: "Certificate", summary: "Registered with the Ministry of Corporate Affairs to receive CSR funds.", cover: "", fileUrl: IMG("2026/05/CSR-Certificate.pdf"), date: "2026-01-01" },
];

const MEDIA = ["2026/01/2816X1536-scaled.jpg", "2026/01/700X1024.jpg", "2026/01/Gemini_Generated_Image_nojczjnojczjnojc.png", "2026/01/ChatGPT-Image-Jan-10-2026-09_04_46-AM.png"];

/** Several build workers can start at once — a lock row makes sure only one of them syncs (this caused duplicate rows). */
export async function syncContent(db: Client) {
  const one = async (sql: string, args: InValue[] = []) => (await db.execute({ sql, args })).rows as any[];
  const v = await one(`SELECT value FROM settings WHERE key = 'content_version'`);
  if (Number(v[0]?.value || 1) >= VERSION) return;
  await one(`DELETE FROM settings WHERE key = 'content_lock' AND updatedAt < datetime('now', '-3 minutes')`);
  try { await one(`INSERT INTO settings (key, value, updatedAt) VALUES ('content_lock', '1', datetime('now'))`); } catch { return; }
  try { await syncContentInner(db); } finally { await one(`DELETE FROM settings WHERE key = 'content_lock'`); }
}

/** Remove rows that were inserted twice (keeps the oldest copy). */
async function dedupe(q: (sql: string, args?: InValue[]) => Promise<any[]>) {
  const file = (c: string) => `replace(replace(COALESCE(${c},''), 'https://ccraf.com/wp-content/uploads/', ''), '/uploads/ccraf/', '')`;
  const keys: [string, string][] = [["publications", "title"], ["team", "name"], ["testimonials", "name"], ["gallery", file("url")], ["events", "slug"], ["causes", "slug"], ["posts", "slug"], ["programs", "slug"], ["partners", "name"], ["jobs", "title"], ["faqs", "question"], ["announcements", "title"]];
  for (const [t, k] of keys) {
    try { await q(`DELETE FROM ${t} WHERE id NOT IN (SELECT MIN(id) FROM ${t} GROUP BY ${k})`); } catch { /* table/column may not exist */ }
  }
}

async function syncContentInner(db: Client) {
  const q = async (sql: string, args: InValue[] = []) => (await db.execute({ sql, args })).rows as any[];
  const v = await q(`SELECT value FROM settings WHERE key = 'content_version'`);
  const current = Number(v[0]?.value || 1);
  if (current >= VERSION) return;
  const ins = async (table: string, row: Record<string, any>) => {
    const keys = Object.keys(row);
    await db.execute({
      sql: `INSERT INTO ${table} (${keys.map((k) => `"${k}"`).join(",")}) VALUES (${keys.map(() => "?").join(",")})`,
      args: keys.map((k) => { const x = row[k]; return typeof x === "boolean" ? (x ? 1 : 0) : Array.isArray(x) || (x && typeof x === "object") ? JSON.stringify(x) : x ?? null; }),
    });
  };

  // pages
  for (const p of SYSTEM_PAGES) {
    const ex = await q(`SELECT id, createdAt, updatedAt FROM pages WHERE slug = ?`, [p.slug]);
    const data = { title: p.title, subtitle: p.subtitle || "", bannerImage: p.bannerImage || "", showBanner: p.showBanner !== false ? 1 : 0, sections: JSON.stringify(p.sections) };
    if (!ex.length) await ins("pages", { ...data, slug: p.slug, published: true });
    else if (ex[0].createdAt === ex[0].updatedAt)
      await q(`UPDATE pages SET title=?, subtitle=?, bannerImage=?, showBanner=?, sections=? WHERE id=?`, [data.title, data.subtitle, data.bannerImage, data.showBanner, data.sections, ex[0].id]);
  }

  // team & testimonials: replace placeholders
  await q(`DELETE FROM team WHERE name LIKE '%(sample)%'`);
  if (!(await q(`SELECT id FROM team LIMIT 1`)).length) for (const [i, m] of TEAM.entries()) await ins("team", { ...m, photo: TEAM_PHOTOS[m.name] ? IMG(TEAM_PHOTOS[m.name]) : "", sortOrder: i });
  await q(`DELETE FROM testimonials WHERE name LIKE '%(sample)%'`);
  if (!(await q(`SELECT id FROM testimonials LIMIT 1`)).length) for (const [i, [name, role, quote]] of TESTIMONIALS.entries()) await ins("testimonials", { name, role, quote, photo: "", sortOrder: i });

  // documents
  await q(`DELETE FROM publications WHERE title IN ('CCRAF Newsletter – Edition 1', 'Best Practices: School Mental-Health Sessions') AND createdAt = updatedAt`);
  for (const d of DOCS) if (!(await q(`SELECT id FROM publications WHERE title = ? OR fileUrl LIKE ?`, [d.title, "%" + d.fileUrl.split("/uploads/").pop()])).length) await ins("publications", d);

  // media
  for (const [i, path] of MEDIA.entries()) if (!(await q(`SELECT id FROM gallery WHERE url LIKE ?`, ["%" + path])).length) await ins("gallery", { title: `CCRAF in action ${i + 1}`, kind: "image", url: IMG(path), album: "Media", caption: "", date: "2026-01-10" });

  // careers / internship
  await q(`DELETE FROM jobs WHERE title = 'Field Coordinator' AND createdAt = updatedAt`);
  if (!(await q(`SELECT id FROM jobs WHERE kind = 'Internship'`)).length)
    await ins("jobs", { title: "Internship Program", kind: "Internship", location: "Jaipur · Online / Offline / Hybrid", summary: "4–12 week non-stipendiary internship with a completion certificate.", description: "<p>Open to UG/PG/M.Phil./Ph.D. students and recent graduates (55%+). See the <a href=\"/internship\">Internship Program</a> page.</p>", active: true });
  if (!(await q(`SELECT id FROM jobs WHERE title = 'General Application – All Roles'`)).length)
    await ins("jobs", { title: "General Application – All Roles", kind: "Job", location: "Jaipur (Corporate Office) / Field / Remote", summary: "Full-time, part-time, contractual and volunteer engagements across programme, research, field, training, counselling, advocacy, admin and media roles.", description: "<p>No specific opening right now? Send us your profile and preferred role — we'll contact you when a matching position opens.</p>", active: true });

  if (current < 3) await v3(q, ins);
  if (current < 11) {
    // swap the old single "video" block for the YouTube gallery and give Instagram blocks real posts
    const IG = ["DhSf9-Ti4lq", "DhP-K2UxQQJ", "DhNYy2WCIhf", "DhNX144xvu-", "DhFpa0pRBy8", "DhDH-0Qya1A", "DhDFUzCC08A", "Dfre4pNRdEH", "DfCb5ixSoTc", "De1D89VxvDw"].map((c) => `https://www.instagram.com/reel/${c}/`);
    for (const pg of await q(`SELECT id, slug, sections FROM pages`)) {
      let secs: any[] = []; try { secs = JSON.parse(String(pg.sections || "[]")); } catch { continue; }
      if (!Array.isArray(secs)) continue;
      let changed = false;
      secs = secs.map((sec) => {
        if (sec?.type === "video" && /youtube\.com\/@|youtube\.com\/(c|channel)\//.test(String(sec.props?.url || ""))) { changed = true; return { ...sec, type: "youtube", props: { eyebrow: "YouTube", title: sec.props?.title || "Stories in motion", subtitle: "Sessions, workshops and voices from the communities we work with.", limit: 12, bg: sec.props?.bg } }; }
        if (sec?.type === "instagram" && !(sec.props?.postUrls || []).length) { changed = true; return { ...sec, props: { ...sec.props, postUrls: IG, limit: Math.max(Number(sec.props?.limit) || 0, 12) } }; }
        return sec;
      });
      if (pg.slug === "media" && !secs.some((x) => x?.type === "youtube")) { secs.unshift({ id: "yt" + Date.now(), type: "youtube", props: { eyebrow: "YouTube", title: "Videos", subtitle: "Watch our sessions, campaigns and community stories.", limit: 15 } }); changed = true; }
      if (changed) await q(`UPDATE pages SET sections = ? WHERE id = ?`, [JSON.stringify(secs), pg.id]);
    }
  }
  if (current < 15) {
    // phone number changed to +91 77372 24701 — update every saved text (settings, pages, content)
    const swaps: [string, string][] = [["+91 9799024701", "+91 77372 24701"], ["+919799024701", "+917737224701"], ["9799024701", "7737224701"], ["97990 24701", "77372 24701"], ["97990-24701", "77372-24701"], ["979 902 4701", "773 722 4701"]];
    const tables = await q(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`);
    for (const t of tables) {
      const table = String(t.name);
      if (["donations", "applications", "messages", "subscribers", "users"].includes(table)) continue; // never touch people's own records
      const cols = (await q(`PRAGMA table_info("${table}")`)).filter((c: any) => /TEXT/i.test(String(c.type))).map((c: any) => String(c.name));
      for (const col of cols) for (const [from, to] of swaps)
        await q(`UPDATE "${table}" SET "${col}" = replace("${col}", ?, ?) WHERE "${col}" LIKE ?`, [from, to, `%${from}%`]);
    }
  }
  if (current < 14) {
    // home page: add the upcoming-event promotion right after the hero (it hides itself when nothing is promoted)
    for (const pg of await q(`SELECT id, sections FROM pages WHERE slug = 'home'`)) {
      let secs: any[] = []; try { secs = JSON.parse(String(pg.sections || "[]")); } catch { continue; }
      if (!Array.isArray(secs) || secs.some((x) => x?.type === "upcomingEvent")) continue;
      const at = Math.max(0, secs.findIndex((x) => x?.type === "hero") + 1);
      secs.splice(at, 0, { id: "upev" + Date.now(), type: "upcomingEvent", props: { heading: "Upcoming event" } });
      await q(`UPDATE pages SET sections = ? WHERE id = ?`, [JSON.stringify(secs), pg.id]);
    }
  }
  if (current < 13) {
    // Best Practices page only had an (empty) documents list — give it real content unless the admin already changed it
    for (const pg of await q(`SELECT id, sections FROM pages WHERE slug = 'best-practices'`)) {
      let secs: any[] = []; try { secs = JSON.parse(String(pg.sections || "[]")); } catch {}
      if (Array.isArray(secs) && secs.length <= 1 && (!secs[0] || secs[0].type === "publications"))
        await q(`UPDATE pages SET sections = ? WHERE id = ?`, [JSON.stringify(BEST_PRACTICES.map((x, i) => ({ id: "bp" + i, ...x }))), pg.id]);
    }
  }
  if (current < 12) {
    const P: [string, string, string, string][] = [
      ["desire", "Foundation / Trust", "Desire Foundation is a non-profit that works with children and communities on education, health and well-being.", "Child well-being, Education, Community outreach"],
      ["national health mission", "Government", "The National Health Mission is the Government of India's flagship programme for accessible, affordable and quality health care, including adolescent and mental health.", "Mental health, Adolescent health, Awareness"],
      ["rajasthan education", "Government", "The Department of School Education, Government of Rajasthan, runs the state's government schools and student-welfare programmes.", "School programmes, Life skills, Student well-being"],
      ["wcd", "Government", "The Women & Child Development Department, Government of Rajasthan, leads programmes for the safety, nutrition and empowerment of women and children.", "Women empowerment, Child protection, Gender equity"],
    ];
    for (const [match, category, about, areas] of P)
      await q(`UPDATE partners SET category = COALESCE(NULLIF(category, ''), ?), about = COALESCE(NULLIF(about, ''), ?), areas = COALESCE(NULLIF(areas, ''), ?) WHERE lower(name) LIKE ?`, [category, about, areas, `%${match}%`]);
  }
  if (current < 10) await dedupe(q);
  if (current < 8) {
    // the scrolling ticker repeated the top-bar message — switch it off unless edited
    await q(`UPDATE announcements SET active = 0 WHERE display = 'ticker' AND title LIKE '80G tax benefit%' AND createdAt = updatedAt`);
  }
  if (current < 7) {
    for (const [name, path] of Object.entries(TEAM_PHOTOS))
      await q(`UPDATE team SET photo = ? WHERE lower(name) = lower(?) AND (photo IS NULL OR photo = '')`, [IMG(path), name]);
  }
  if (current < 6) {
    // an image that no longer exists on ccraf.com
    for (const [t, c] of [["programs", "image"], ["posts", "cover"]] as const)
      await q(`UPDATE ${t} SET ${c} = ? WHERE ${c} LIKE '%Gemini_Generated_Image_zcsd0wzcsd0wzcsd%'`, [IMG("2025/12/Mental-Health-Mission-683x1024.png")]);
  }

  await q(`INSERT INTO settings (key, value, updatedAt) VALUES ('content_version', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [String(VERSION)]);
}
