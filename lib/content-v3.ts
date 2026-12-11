import type { InValue } from "@libsql/client";
import { IMG } from "./defaults";

// v3 content upgrade: full text & original images from ccraf.com for causes, focus areas, projects, partners and gallery.
// Only rows the admin has never edited are changed.

const CAUSES = [
  { slug: "slum-children-education", title: "Donate for Slum Children Education", category: "Education", image: IMG("2026/01/Gemini_Generated_Image_dk2t2kdk2t2kdk2t-9.png"), second: IMG("2026/01/ChatGPT-Image-May-16-2026-05_08_07-PM-300x240.png"), amounts: ["1000", "3000", "5000"], impactNote: "Minimum gift ₹500 · every rupee goes to learning, food and safety",
    summary: "Education, nutritious food, learning materials and a safe environment for children growing up in Jaipur's underserved slum communities.",
    content: "<p>Children in urban slums often miss school because of poverty, hunger and unsafe surroundings. Your gift gives them books and learning materials, nutritious meals and a safe, caring space to learn — so they can grow into a healthier, more hopeful future.</p><ul><li>Learning materials, uniforms and school kits</li><li>Nutritious food for growing children</li><li>A safe environment with mentoring and life skills</li></ul>" },
  { slug: "greener-tomorrow", title: "Support a Greener Tomorrow", category: "Environment", image: IMG("2026/01/Gemini_Generated_Image_dk2t2kdk2t2kdk2t.png"), second: IMG("2026/01/ChatGPT-Image-May-16-2026-05_10_37-PM-300x200.png"), amounts: ["400", "500", "700"], impactNote: "Minimum gift ₹100",
    summary: "Tree plantation, water conservation, waste management, clean-community campaigns and eco-awareness for safer, greener, healthier communities.",
    content: "<p>A healthy planet is the foundation of healthy communities. With your support CCRAF runs:</p><ul><li>Tree plantation drives</li><li>Water conservation and waste management</li><li>Clean community campaigns</li><li>Eco-awareness programmes in schools and neighbourhoods</li></ul><p>Together we can build greener communities for today and for future generations.</p>" },
  { slug: "elderly-care-support", title: "Elderly Care and Support", category: "Elderly", image: IMG("2025/12/Gemini_Generated_Image_dk2t2kdk2t2kdk2t-8.png"), second: IMG("2026/01/ChatGPT-Image-May-16-2026-05_12_25-PM-300x200.png"), amounts: ["500", "1000", "10000"], impactNote: "Minimum gift ₹100",
    summary: "Care, companionship, health support, nutrition and emotional well-being for elderly people in need — so every senior lives with dignity.",
    content: "<p>Many senior citizens live alone, without regular care or company. Your donation provides companionship, health support, nutrition and emotional well-being services so that every elder lives with dignity, respect, safety and compassion.</p>" },
  { slug: "help-in-suffering", title: "Help In Suffering", category: "Disaster relief", image: IMG("2025/12/Gemini_Generated_Image_dk2t2kdk2t2kdk2t-5.png"), second: IMG("2025/12/Disaster-Relief-252x300.png"), amounts: ["5000", "10000", "20000"], impactNote: "Minimum gift ₹100",
    summary: "Timely disaster relief and humanitarian aid — food, essentials, psychosocial support and rehabilitation for families hit by crises.",
    content: "<p>When natural or human-made disasters strike, families lose homes, income and peace of mind. CCRAF responds with:</p><ul><li>Emergency response, food and essential supplies</li><li>Psychosocial support for trauma and distress</li><li>Rehabilitation and community resilience building</li></ul><p>Help families recover with dignity, safety and hope.</p>" },
  { slug: "animal-help", title: "Animal Help", category: "Animal welfare", image: IMG("2025/12/Gemini_Generated_Image_dk2t2kdk2t2kdk2t-4.png"), second: IMG("2025/12/Animal-Help-252x300.png"), amounts: ["1000", "2000", "3000", "10000"], impactNote: "Minimum gift ₹500",
    summary: "Rescue, care, feeding and medical help for homeless and abandoned animals, plus awareness on kindness and responsible care.",
    content: "<p>Homeless and abandoned animals suffer from hunger, injury and neglect. Your support funds rescue, feeding, shelter and medical care, and community awareness on animal welfare, kindness and responsible care.</p>" },
  { slug: "support-our-seniors", title: "Support Our Seniors", category: "Elderly", image: IMG("2025/12/Gemini_Generated_Image_dk2t2kdk2t2kdk2t-8.png"), second: "", amounts: ["1000", "2000", "3000"], impactNote: "Minimum gift ₹100",
    summary: "Stand with senior citizens who need care, health support and companionship in their later years.",
    content: "<p>Your gift helps senior citizens receive regular health check-ups, medicines, nutrition and the warmth of companionship.</p>" },
];

const PROGRAMS: Record<string, { content: string; highlights: string[] }> = {
  "mental-health-psychosocial-support": { highlights: ["Psycho-education on emotions, stress & coping", "School & college programmes (academic stress, peer relationships, digital well-being, career anxiety)", "Community campaigns to reduce stigma", "Counselling referrals to qualified professionals", "Training teachers, community workers & youth volunteers"],
    content: "<p>Mental health is central to well-being, education and community resilience. CCRAF's Mental Health & Psychosocial Support (MHPSS) work reduces psychosocial distress and builds coping skills among children, adolescents, women and vulnerable communities.</p><h3>Our approach</h3><p>Preventive, promotive and referral-oriented — combining psycho-education with community engagement around emotional literacy, resilience, life skills and access to professional help.</p><h3>Key components</h3><ul><li><b>Psycho-education:</b> structured sessions on emotional well-being, stress, self-awareness and coping for students, women and community members.</li><li><b>School & college programmes:</b> age-appropriate work on academic stress, peer relationships, digital well-being and career anxiety.</li><li><b>Community outreach:</b> awareness campaigns that reduce stigma and encourage help-seeking.</li><li><b>Counselling referrals:</b> identifying people in need and linking them with qualified professionals and public health services.</li><li><b>Capacity building:</b> training teachers, community workers and youth volunteers to identify and respond to psychosocial concerns.</li></ul><p>We aim to create safe, inclusive and supportive environments where mental health is addressed with dignity, through evidence-informed practice and community involvement.</p>" },
  "womens-empowerment-gender-justice": { highlights: ["Psycho-social well-being & referrals", "Rights, entitlements & social protection schemes", "Life skills, financial literacy & leadership", "Skill-building & livelihood support", "Women's collectives against discrimination & violence"],
    content: "<p>CCRAF works for women's empowerment and gender justice through inclusive, rights-based and evidence-informed action — with a focus on women and adolescent girls in underserved communities, especially urban informal settlements.</p><p>Our community-centred, psycho-educational approach tackles barriers to education, health, livelihoods and decision-making by combining mental well-being, legal awareness, life skills and collective action.</p><h3>Key focus areas</h3><ul><li><b>Psycho-social well-being:</b> mental-health awareness, emotional resilience and referrals.</li><li><b>Rights & entitlements:</b> gender rights, social protection schemes and public services.</li><li><b>Life skills & leadership:</b> communication, decision-making, financial literacy and community leadership.</li><li><b>Economic empowerment:</b> skill-building, livelihood support and local opportunities.</li><li><b>Community advocacy:</b> strengthening women's collectives against gender-based discrimination and violence.</li></ul><p>Working with local institutions, women's collectives and civil society, we build pathways to gender equity so women can improve their own well-being and contribute to their families and communities.</p>" },
  "youth-life-skills-education": { highlights: ["Emotional intelligence & resilience", "Critical thinking, communication & decision-making", "Academic stress, gender sensitivity & digital safety", "Career awareness & civic engagement", "Interactive workshops with referral support"],
    content: "<p>Our Youth & Life Skills Education initiatives build psychosocial skills in adolescents and young people through a psycho-educational, evidence-informed approach — strengthening emotional intelligence, critical thinking, communication, decision-making, resilience and social responsibility.</p><p>We work with schools, colleges and community institutions, delivering age-appropriate modules on academic stress, mental well-being, gender sensitivity, digital safety, career awareness and civic engagement through interactive workshops, reflective learning and referral support.</p><p>By investing in young people we nurture confident, informed and socially conscious individuals who contribute to their communities and to wider development.</p>" },
  "community-resilience-livelihoods": { highlights: ["Women's livelihoods: skills, financial literacy & schemes", "Collective action & local leadership", "Mental well-being within livelihood programmes", "Links with government schemes, PRIs & urban local bodies", "Youth & volunteer leadership"],
    content: "<p>This vertical helps vulnerable communities cope with social, economic and psychosocial challenges. We see resilience as a collective process built on access to resources, skills, rights and community support.</p><p>Our work centres on women, youth and informal community groups, especially in urban informal settlements and under-resourced areas, using participatory, rights-based methods to improve livelihood security, confidence, agency and social cohesion.</p><h3>Key focus areas</h3><ul><li><b>Women's livelihood strengthening:</b> skills training, financial literacy and links to income and social protection schemes.</li><li><b>Community-based resilience:</b> collective action, mutual support and local leadership.</li><li><b>Psychosocial integration:</b> mental well-being and coping skills built into livelihood and community programmes.</li><li><b>Institutional linkages & advocacy:</b> with government schemes, Panchayati Raj Institutions, urban local bodies and community groups.</li><li><b>Youth & community leadership:</b> engaging young people and volunteers in local development.</li></ul>" },
  "advocacy-training-research": { highlights: ["Advocacy on mental health, gender equity & child well-being", "Training for students, educators, women's groups & community workers", "Field studies & action research", "Programme documentation", "Inputs to academic & policy discussions"],
    content: "<p>Our advocacy, training and research rest on evidence-informed, rights-based and community-responsive social development. The three pillars work together to shape practice, build capacity and inform policy.</p><h3>Advocacy</h3><p>Community and policy advocacy on mental health, gender equity, child and youth well-being and social protection — amplifying grassroots voices and promoting rights awareness with communities and institutions.</p><h3>Training & capacity building</h3><p>Structured, participatory training for students, educators, women's groups, community workers and institutions on psycho-education, life skills, mental well-being, leadership and resilience.</p><h3>Research & knowledge generation</h3><p>Field studies, programme documentation and action research that guide our interventions and advocacy, and contribute to academic and policy discussions.</p>" },
};

const EVENTS: Record<string, { image: string; gallery: string[]; summary: string; content: string }> = {
  "naari-samvad": { image: IMG("2025/12/Naari-sanwad11-800x500.png"), gallery: [IMG("2025/12/Naari-sanwad11-800x500.png"), IMG("2025/12/Naari-sanwad-1-1024x683.png")], summary: "A women-focused initiative creating safe, inclusive spaces where women connect, share experiences and lead positive change.",
    content: "<p><b>Naari Samvad</b> (नारी संवाद) is a women-focused initiative by CCRAF that creates safe, inclusive spaces where women can connect, share their experiences and lead positive change in their communities.</p><p>Themes include dialogue, leadership, mental well-being, education, environmental awareness and sustainable community development — with a special focus on grassroots women.</p>" },
  "mental-health-career-guidance-mission": { image: IMG("2026/05/IMG_8766-800x500.jpg"), gallery: [IMG("2026/05/IMG_8766-800x500.jpg"), IMG("2025/12/Mental-Health-Mission-683x1024.png")], summary: "Workshops, counselling, well-being activities, life skills and career guidance — reaching 4,000+ students across 20+ schools.",
    content: "<p>The Mental Health & Career Guidance Mission promotes mental well-being and informed career decisions among students and youth.</p><ul><li>Workshops and counselling</li><li>Well-being activities and life-skills programmes</li><li>Career guidance in schools and communities</li></ul><p>The mission has reached <b>more than 4,000 students across 20+ schools</b>.</p>" },
  "resilient-communities-sustainable-futures": { image: IMG("2025/12/Old-age-1-800x500.png"), gallery: [IMG("2025/12/Old-age-1-800x500.png"), IMG("2025/12/Resilient-1-683x1024.png")], summary: "Building the adaptive capacity of vulnerable communities — women, youth and informal groups in urban settlements.",
    content: "<p>This initiative builds the adaptive capacity of vulnerable communities facing social, economic and psychosocial challenges, prioritising women, youth and informal community groups in urban informal settlements.</p><ul><li>Women's livelihood strengthening — skills, financial literacy, links to income and social protection</li><li>Community-based resilience through collective action and local leadership</li><li>Mental well-being integrated into livelihood programmes</li><li>Links with government schemes, PRIs, urban local bodies and community organisations</li><li>Youth and volunteer engagement in local development</li></ul>" },
  "threads-of-change": { image: IMG("2025/12/Gemini_Generated_Image_vztm2bvztm2bvztm.png"), gallery: [IMG("2025/12/Gemini_Generated_Image_vztm2bvztm2bvztm.png"), IMG("2025/12/Women-empowerment-683x1024.png")], summary: "Tailoring, stitching, embroidery and garment-making training that turns skills into income for women and adolescent girls.",
    content: "<p>Under our Women Empowerment Programme, <b>Threads of Change</b> trains women and adolescent girls from marginalised communities in tailoring, stitching, embroidery and garment-making — while building confidence and entrepreneurial skills.</p><p>Participants are encouraged to start home-based businesses or find self-employment. We connect trained women with local production units, boutiques and tailoring centres, and offer mentorship and market links.</p><p><b>Outcomes:</b> steadier income, women-led micro-enterprises, greater social participation, and awareness of women's rights, financial literacy and health.</p>" },
};

const PARTNER_LOGOS: Record<string, string> = {
  "Desire Foundation": IMG("2026/01/cropped-Desire-Foundation-Logo-05-q3wmrrzzqvk9cw1uxlshhr6dun8zriiyfyy3k5yvew-removebg-preview-300x190.png"),
  "National Health Mission": IMG("2020/08/national-health-mission-logo-png_seeklogo-389828-300x300.png"),
  "Rajasthan Education Department": IMG("2020/08/department-of-education-rajasthan-logo-300x300.png"),
  "WCD, Rajasthan": IMG("2020/08/WCD-300x189.jpg"),
};

const EXTRA_GALLERY = [
  ["Building Resilient, Responsible & Future-Ready Youth", "2026/01/2816X1536-scaled.jpg"], ["Transforming Lives Through Tailoring & Stitching", "2026/01/Gemini_Generated_Image_dk2t2kdk2t2kdk2t-3.png"],
  ["From Survival to Success: Education for Every Child", "2026/01/Screenshot-2026-03-17-115654.png"], ["Promoting Green Initiatives", "2026/01/Gemini_Generated_Image_dk2t2kdk2t2kdk2t.png"],
  ["Training & Research", "2026/01/IMG_0327.JPG-scaled.jpg"], ["Naari Samvad", "2025/12/Naari-sanwad-1-1024x683.png"], ["Mental Health Mission", "2025/12/Mental-Health-Mission-683x1024.png"],
  ["Resilient Communities", "2025/12/Resilient-1-683x1024.png"], ["Women Empowerment", "2025/12/Women-empowerment-683x1024.png"], ["About CCRAF", "2026/05/CCRAF-Pic.png"],
];

type Q = (sql: string, args?: InValue[]) => Promise<any[]>;
type Ins = (t: string, r: Record<string, any>) => Promise<void>;

export async function v3(q: Q, ins: Ins) {
  const unedited = async (table: string, slug: string) => {
    const r = await q(`SELECT id, createdAt, updatedAt FROM ${table} WHERE slug = ?`, [slug]);
    return r[0] ? (r[0].createdAt === r[0].updatedAt ? Number(r[0].id) : null) : undefined;
  };
  for (const [i, c] of CAUSES.entries()) {
    const content = c.content + (c.second ? `<p><img src="${c.second}" alt="${c.title}"></p>` : "");
    const id = await unedited("campaigns", c.slug);
    if (id === undefined) await ins("campaigns", { slug: c.slug, title: c.title, category: c.category, image: c.image, summary: c.summary, content, suggestedAmounts: c.amounts, impactNote: c.impactNote, goal: 200000, raised: 0, offlineRaised: 0, featured: i < 3, active: true, sortOrder: i });
    else if (id) await q(`UPDATE campaigns SET title=?, category=?, image=?, summary=?, content=?, suggestedAmounts=?, impactNote=?, sortOrder=? WHERE id=?`, [c.title, c.category, c.image, c.summary, content, JSON.stringify(c.amounts), c.impactNote, i, id]);
  }
  // "Threads of Change" is a project on ccraf.com, not a cause
  await q(`DELETE FROM campaigns WHERE slug = 'threads-of-change' AND createdAt = updatedAt AND id NOT IN (SELECT COALESCE(campaignId, 0) FROM donations)`);
  for (const [slug, p] of Object.entries(PROGRAMS)) {
    const id = await unedited("programs", slug);
    if (id) await q(`UPDATE programs SET content=?, highlights=? WHERE id=?`, [p.content, JSON.stringify(p.highlights), id]);
    const pid = await unedited("posts", slug);
    if (pid) await q(`UPDATE posts SET content=? WHERE id=?`, [p.content, pid]);
  }
  for (const [slug, e] of Object.entries(EVENTS)) {
    const id = await unedited("events", slug);
    if (id) await q(`UPDATE events SET image=?, gallery=?, summary=?, content=? WHERE id=?`, [e.image, JSON.stringify(e.gallery), e.summary, e.content, id]);
  }
  for (const [name, logo] of Object.entries(PARTNER_LOGOS)) await q(`UPDATE partners SET logo = ? WHERE name = ? AND (logo IS NULL OR logo = '')`, [logo, name]);
  for (const [title, path] of EXTRA_GALLERY) if (!(await q(`SELECT id FROM gallery WHERE url LIKE ?`, ["%" + path])).length) await ins("gallery", { title, kind: "image", url: IMG(path), album: "Field", caption: "", date: "2026-01-10" });
  await q(`DELETE FROM gallery WHERE title LIKE 'Field moment %' AND createdAt = updatedAt`);
  if (!(await q(`SELECT id FROM gallery WHERE kind = 'video' AND url LIKE '%centreforcraf%'`)).length)
    await ins("gallery", { title: "Stories in Motion — CCRAF on YouTube", kind: "video", url: "https://www.youtube.com/@centreforcraf", album: "Videos", caption: "400+ videos from our sessions", date: "2026-01-10" });
}
