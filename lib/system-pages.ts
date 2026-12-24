// Every page of the website is a CMS page built from sections. These are the defaults:
// they are created in the database on first run (and for pages added in later versions),
// and act as a fallback if a page is ever deleted. Edit them all in Admin → Pages.
import { IMG } from "./defaults";

type S = { type: string; props: Record<string, any> };
export type SysPage = { title: string; slug: string; subtitle?: string; bannerImage?: string; showBanner?: boolean; sections: S[]; seoDescription?: string };

const cta = (title: string, text: string, buttonLabel = "Donate Now", buttonHref = "/donate", secondaryLabel = "Become a Volunteer", secondaryHref = "/join-now"): S =>
  ({ type: "cta", props: { title, text, buttonLabel, buttonHref, secondaryLabel, secondaryHref } });

export const BEST_PRACTICES = [
  { type: "cards", props: { eyebrow: "From the field", title: "Practices that work", subtitle: "Approaches we use and refine across schools, colleges and communities in Rajasthan.", columns: "3", items: [
    { title: "Community-based & rights-based", text: "Every programme starts from local needs, working hand in hand with schools, colleges, women's groups, Panchayati Raj Institutions and local NGOs.", icon: "Users" },
    { title: "Psycho-education in schools", text: "Interactive mental-health and life-skills sessions that help students manage stress, build confidence and ask for help.", icon: "Brain" },
    { title: "Skills linked to livelihoods", text: "Tailoring and stitching training for women, connected to job linkages and income support.", icon: "HeartHandshake" },
    { title: "Youth as changemakers", text: "Internships and youth-leadership activities that grow the next generation of community leaders.", icon: "GraduationCap" },
    { title: "Evidence-informed design", text: "Feedback from headmasters, teachers and participants shapes how each session and programme improves.", icon: "BarChart3" },
    { title: "Partnerships for scale", text: "Collaboration with government departments, foundations and institutions to take what works to more people.", icon: "Handshake" },
  ] } },
  { type: "publications", props: { eyebrow: "Documents", title: "Best-practice documents", kind: "Best Practices", bg: "soft" } },
  { type: "cta", props: { title: "Want to bring these practices to your school or community?", text: "Partner with us or invite our team for a session.", buttonLabel: "Partner with us", buttonHref: "/join-as-a-partner", secondaryLabel: "Contact us", secondaryHref: "/contact" } },
];

export const SYSTEM_PAGES: SysPage[] = [
  {
    title: "Home", slug: "home", showBanner: false, sections: [
      { type: "hero", props: { eyebrow: "Not-for-profit · Jaipur, Rajasthan", title: "Building Resilient Minds & Empowered", highlight: "Communities", words: ["Youth", "Women", "Families"], images: [IMG("2026/01/2816X1536-scaled.jpg"), IMG("2026/05/IMG_8766-800x500.jpg"), IMG("2025/12/Naari-sanwad-1-1024x683.png"), IMG("2026/01/IMG_0327.JPG-scaled.jpg")], subtitle: "CCRAF works with students, women and vulnerable communities to strengthen mental health, promote gender equality and build resilient communities through psycho-education, advocacy and field programmes.", primaryLabel: "Donate Now", primaryHref: "/donate", secondaryLabel: "Know More", secondaryHref: "/about-us", image: IMG("2026/05/IMG_9031-scaled.jpg"), show3D: false } },
      { type: "upcomingEvent", props: { heading: "Upcoming event" } },
      { type: "whatsNew", props: { title: "What's new" } },
      { type: "focusAreas", props: { eyebrow: "What We Do", title: "Our Focus Areas", subtitle: "Five connected programmes that build resilience from the individual to the community." } },
      { type: "campaigns", props: { eyebrow: "Support Transformation", title: "Causes that need you today", subtitle: "100% transparent. 80G tax benefit on every gift.", limit: 6 } },
      { type: "parallax", props: { eyebrow: "We Care", title: "Every voice matters. Every life counts.", text: "From classrooms to bastis, we build resilient minds and empowered communities across Rajasthan.", image: IMG("2026/05/IMG_9031-scaled.jpg"), buttonLabel: "Our Story", buttonHref: "/about-us" } },
      { type: "stats", props: { eyebrow: "Our Impact & Reach", title: "Every number is a life touched", subtitle: "Across villages, schools and slum communities of Rajasthan.", bg: "soft" } },
      { type: "donorWall", props: { eyebrow: "Our Supporters", title: "Hearts Behind the Change", subtitle: "Every name here is someone who chose to make a difference. Thank you.", limit: 9, showAmount: true, layout: "marquee", bg: "soft" } },
      { type: "imageText", props: { eyebrow: "We Care", title: "For people, for the planet, for the future", html: "<p>From a counselling session in a government school to a stitching class in a basti, our work starts with listening. We combine psychology, rights-based advocacy and livelihoods so that change lasts.</p><ul><li>Mental-health & career guidance missions across districts</li><li>Naari Samvad dialogues with women</li><li>Green & elderly-care initiatives</li></ul>", image: IMG("2026/05/IMG_8766-400x300.jpg"), imageSide: "left", buttonLabel: "Our Story", buttonHref: "/about-us" } },
      { type: "cards", props: { eyebrow: "Helping Hands", title: "Where your support goes", columns: "3", items: [
        { title: "Building Resilient, Responsible & Future-Ready Youth", text: "Life-skills programmes that build psychosocial competencies in adolescents and young people.", image: IMG("2026/01/2816X1536-scaled.jpg"), href: "/focus-areas/youth-life-skills-education" },
        { title: "Transforming Lives Through Tailoring & Stitching", text: "Skill-based tailoring and stitching training that improves employability for women and youth.", image: IMG("2026/01/Gemini_Generated_Image_dk2t2kdk2t2kdk2t-3.png"), href: "/events/threads-of-change" },
        { title: "From Survival to Success: Education for Every Child", text: "Basic education, nutritious food and a safe learning environment for children in underserved slums.", image: IMG("2026/01/Screenshot-2026-03-17-115654.png"), href: "/causes/slum-children-education" },
        { title: "Promoting Green Initiatives for a Sustainable Future", text: "Water conservation, plantation drives, waste management, community awareness and ecological restoration.", image: IMG("2026/01/Gemini_Generated_Image_dk2t2kdk2t2kdk2t.png"), href: "/causes/greener-tomorrow" },
        { title: "Strengthening Communities Through Training & Research", text: "Capacity-building, professional training and community-based research.", image: IMG("2026/01/IMG_0327.JPG-scaled.jpg"), href: "/focus-areas/advocacy-training-research" },
        { title: "Help in Suffering", text: "Emergency relief, psychosocial support and rehabilitation for families hit by disasters.", image: IMG("2025/12/Gemini_Generated_Image_dk2t2kdk2t2kdk2t-5.png"), href: "/causes/help-in-suffering" },
      ] } },
      { type: "events", props: { eyebrow: "On the ground", title: "Events & Projects", limit: 4, bg: "soft" } },
      { type: "testimonials", props: { eyebrow: "Transforming Young Minds", title: "Feedback & Testimonials" } },
      { type: "posts", props: { eyebrow: "Insights", title: "Stories from the field", limit: 3 } },
      { type: "youtube", props: { eyebrow: "YouTube", title: "Stories in motion", subtitle: "Sessions, workshops and voices from the communities we work with.", limit: 12 } },
      { type: "instagram", props: { eyebrow: "@ccraf_india", title: "Live from Instagram", subtitle: "Moments from our sessions, campaigns and communities.", limit: 12, bg: "soft", postUrls: ["https://www.instagram.com/reel/DhSf9-Ti4lq/", "https://www.instagram.com/reel/DhP-K2UxQQJ/", "https://www.instagram.com/reel/DhNYy2WCIhf/", "https://www.instagram.com/reel/DhNX144xvu-/", "https://www.instagram.com/reel/DhFpa0pRBy8/", "https://www.instagram.com/reel/DhDH-0Qya1A/", "https://www.instagram.com/reel/DhDFUzCC08A/", "https://www.instagram.com/reel/Dfre4pNRdEH/", "https://www.instagram.com/reel/DfCb5ixSoTc/", "https://www.instagram.com/reel/De1D89VxvDw/"] } },
      { type: "membersWall", props: { eyebrow: "Our People", title: "Our Volunteers & Members", subtitle: "Changemakers who joined CCRAF — approved and welcomed by our team.", kinds: ["volunteer", "internship"], limit: 12 } },
      { type: "cta", props: { title: "Be the reason someone smiles today", text: "Volunteer your time, partner with us, or give a gift that changes a life.", buttonLabel: "Donate Now", buttonHref: "/donate", secondaryLabel: "Become a Volunteer", secondaryHref: "/join-now" } },
      { type: "partners", props: { eyebrow: "Together for change", title: "Our Partners" } },
      { type: "newsletter", props: { title: "Stay in the loop", text: "Get our newsletter, field stories and new campaigns in your inbox." } },
    ],
  },
  {
    title: "About CCRAF", slug: "about-us", subtitle: "Centre for Community Resilience and Advocacy Foundation — a not-for-profit working for mental well-being, women's empowerment and resilient communities.", bannerImage: IMG("2026/05/CCRAF-Pic.png"), sections: [
      { type: "imageText", props: { eyebrow: "Who we are", title: "About CCRAF", html: "<p>The Centre for Community Resilience and Advocacy Foundation (CCRAF) is a not-for-profit organisation working on mental health, women's empowerment and community resilience.</p><p>Our work spans psycho-education, life-skills programmes for students, empowerment of women in urban slums, advocacy and evidence-based interventions — alongside an internship programme that grows the next generation of young changemakers.</p>", image: IMG("2026/05/CCRAF-Pic.png"), imageSide: "right", buttonLabel: "Meet our team", buttonHref: "/our-team" } },
      { type: "cards", props: { eyebrow: "What guides us", title: "Vision & Mission", columns: "2", bg: "soft", items: [
        { title: "Our Vision", text: "Resilient, inclusive communities where mental well-being is a priority, where women and youth can thrive, and where every person has the life skills to live with dignity and social responsibility.", icon: "Eye", image: IMG("2026/05/Vision-CCRAF-1.png") },
        { title: "Our Mission", text: "To promote mental well-being, women's empowerment and community resilience through psycho-education, student life skills, evidence-based programmes and rights-based advocacy — while nurturing youth leadership.", icon: "Target", image: IMG("2026/05/CCRAF-Mission-2.png") },
      ] } },
      { type: "cards", props: { eyebrow: "Core values", title: "What we stand for", columns: "3", items: [
        { title: "Equity & inclusion", text: "Everyone deserves access to care, opportunity and dignity.", icon: "Users" },
        { title: "Holistic well-being", text: "Mind, body, livelihood and community — together.", icon: "Brain" },
        { title: "Empowering women & youth", text: "Building voice, skills and leadership.", icon: "HeartHandshake" },
        { title: "Evidence-based practice", text: "Programmes grounded in research and measurement.", icon: "Lightbulb" },
        { title: "Community participation", text: "Solutions designed with, not for, communities.", icon: "Handshake" },
        { title: "Integrity & accountability", text: "Transparent with every rupee and every partner.", icon: "ShieldCheck" },
      ] } },
      { type: "imageText", props: { eyebrow: "Our approach", title: "Community-based, rights-based, evidence-informed", html: "<p>We respond to local needs by working hand in hand with schools, colleges, women's groups, Panchayati Raj Institutions, local NGOs and other stakeholders.</p><ul><li>Training and capacity building</li><li>Mental-health initiatives and counselling referrals</li><li>Career counselling and life skills</li><li>Community campaigns and policy advocacy</li></ul>", image: IMG("2026/05/Our-Approach-1024x1024.png"), imageSide: "left", bg: "soft" } },
      { type: "timeline", props: { eyebrow: "Our journey", title: "From a small idea to a movement", items: [
        { year: "2018", title: "Informal beginning", text: "CCRAF started informally with awareness, life-skills, counselling and advocacy work." },
        { year: "2019", title: "First women's empowerment programme", text: "Tailoring and stitching training with job linkages and income support." },
        { year: "2022", title: "Youth empowerment", text: "Career guidance, life skills and support for setting up small businesses." },
        { year: "2025", title: "Registered as a Section 8 Company", text: "Registered under the Companies Act, 2013 and launched full Mental Health & Psychosocial Support (MHPSS) programmes." },
        { year: "2026", title: "12A, 80G & CSR-1 certified", text: "Received 12A and 80G tax certifications and CSR-1 registration, and opened a Mental Health & Counselling Centre." },
      ] } },
      { type: "parallax", props: { eyebrow: "Way forward", title: "Growing young leaders, stronger women and resilient communities", text: "We will expand mental-health and life-skills work in schools and colleges, strengthen livelihood programmes for women, deepen advocacy and build partnerships.", image: IMG("2026/01/IMG_0327.JPG-scaled.jpg"), buttonLabel: "Partner with us", buttonHref: "/join-as-a-partner" } },
      { type: "stats", props: { title: "Our Impact & Reach", bg: "soft" } },
      cta("Join the movement", "Partner with us to scale programmes that work.", "Partner With Us", "/join-as-a-partner", "Donate", "/donate"),
    ],
  },
  { title: "Our Team", slug: "our-team", subtitle: "Advisors, a committed core team and expert resource persons.", sections: [{ type: "teamGroups", props: {} }, { type: "membersWall", props: { title: "Our Volunteers & Interns", kinds: ["volunteer", "internship"], limit: 24, bg: "soft" } }, cta("Want to work with us?", "Explore careers, internships and volunteering.", "Careers", "/careers", "Internship Program", "/internship")] },
  { title: "Advisory Team", slug: "advisory-team", subtitle: "Senior advisors guiding our programmes and research.", sections: [{ type: "team", props: { group: "Advisory Team" } }] },
  { title: "Core Team", slug: "core-team", subtitle: "The people who run CCRAF every day.", sections: [{ type: "team", props: { group: "Founder" } }, { type: "team", props: { group: "Core Team" } }] },
  { title: "Resource Persons", slug: "resource-person", subtitle: "Experts who lead our trainings, research and field sessions.", sections: [{ type: "team", props: { group: "Resource Person" } }] },
  { title: "Certification", slug: "certification", subtitle: "Our registrations and tax-exemption certificates.", sections: [
    { type: "richText", props: { html: "<p>CCRAF is registered as a Section 8 not-for-profit company. Donations are eligible for tax exemption under Section 80G, and we are registered under 12A and with the Ministry of Corporate Affairs for CSR (CSR-1).</p>" } },
    { type: "publications", props: { kind: "Certificate" } },
  ] },
  { title: "Our Focus Areas", slug: "focus-areas", subtitle: "Five connected focus areas that build resilience from the individual to the community.", sections: [{ type: "focusAreas", props: {} }, { type: "stats", props: { title: "Our Impact & Reach", bg: "soft" } }, cta("Support our programmes", "Every rupee goes to the field.")] },
  { title: "Support Transformation", slug: "causes", subtitle: "Choose a cause close to your heart. Every gift is tax-exempt under 80G and receipted instantly.", sections: [{ type: "causesList", props: { showFilters: true } }, { type: "donorWall", props: { eyebrow: "Wall of Kindness", title: "Hearts Behind the Change", subtitle: "Messages from people who gave.", limit: 12, showAmount: true, layout: "grid", bg: "soft" } }, { type: "faq", props: { title: "Donation FAQs", bg: "soft" } }] },
  { title: "Donate", slug: "donate", showBanner: false, sections: [{ type: "donateForm", props: { eyebrow: "Donate", title: "Your kindness,", highlight: "their tomorrow", subtitle: "Every rupee strengthens a young mind, empowers a woman or supports a family in crisis. Donations are eligible for tax exemption under Section 80G.", showTrust: true, padding: "compact" } }, { type: "donorWall", props: { eyebrow: "Join them", title: "Hearts Behind the Change", subtitle: "Leave a message with your gift — after a quick review it appears here.", limit: 12, showAmount: true, layout: "marquee", bg: "soft" } }] },
  { title: "Newsletter", slug: "newsletter", subtitle: "Quarterly updates from our programmes.", sections: [{ type: "publications", props: { kind: "Newsletter" } }, { type: "newsletter", props: { title: "Get the next edition by email", bg: "soft" } }] },
  { title: "Best Practices", slug: "best-practices", subtitle: "What we've learned from the field.", sections: BEST_PRACTICES },
  { title: "Publications", slug: "publications", subtitle: "Newsletters, best practices, reports and certificates.", sections: [{ type: "publications", props: {} }] },
  { title: "Events & Projects", slug: "events", subtitle: "Where our work comes alive — in classrooms, bastis and villages.", sections: [{ type: "eventsList", props: { showFilters: true } }] },
  { title: "Transforming Young Minds: Feedback & Testimonials", slug: "testimonials", subtitle: "What headmasters, teachers, professors and social workers say about our sessions.", sections: [{ type: "testimonials", props: {} }, { type: "video", props: { title: "Watch our work", url: "https://www.youtube.com/@centreforcraf", bg: "soft" } }] },
  { title: "Media", slug: "media", subtitle: "Photos, videos and press coverage of our work.", sections: [{ type: "youtube", props: { eyebrow: "YouTube", title: "Videos", subtitle: "Watch our sessions, campaigns and community stories.", limit: 15 } }, { type: "mediaGallery", props: {} }, { type: "instagram", props: { title: "On Instagram", limit: 8, bg: "soft", postUrls: ["https://www.instagram.com/reel/DhSf9-Ti4lq/", "https://www.instagram.com/reel/DhP-K2UxQQJ/", "https://www.instagram.com/reel/DhNYy2WCIhf/", "https://www.instagram.com/reel/DhNX144xvu-/", "https://www.instagram.com/reel/DhFpa0pRBy8/", "https://www.instagram.com/reel/DhDH-0Qya1A/", "https://www.instagram.com/reel/DhDFUzCC08A/", "https://www.instagram.com/reel/Dfre4pNRdEH/", "https://www.instagram.com/reel/DfCb5ixSoTc/", "https://www.instagram.com/reel/De1D89VxvDw/"] } }] },
  { title: "Career", slug: "careers", subtitle: "Full-time, part-time, contractual, internship and volunteer roles. Work with purpose.", sections: [
    { type: "cards", props: { title: "Areas you can work in", columns: "4", items: [
      { title: "Programme / Project", text: "Design and run field programmes.", icon: "FolderKanban" }, { title: "Research & Documentation", text: "Studies, reports and impact assessment.", icon: "BookOpen" },
      { title: "Field Coordinator", text: "Community outreach across districts.", icon: "MapPin" }, { title: "Training & Capacity Building", text: "Workshops for schools and communities.", icon: "GraduationCap" },
      { title: "Counselling / Psychology", text: "Psychosocial support and sessions.", icon: "Brain" }, { title: "Advocacy & Policy", text: "Rights-based campaigns.", icon: "Megaphone" },
      { title: "Administration / Accounts", text: "Operations and compliance.", icon: "Building2" }, { title: "Communication / Media", text: "Stories, design and social media.", icon: "Images" },
    ] } },
    { type: "jobsList", props: { title: "Current openings", showForm: true, formKind: "career", bg: "soft" } },
  ] },
  { title: "Internship Program", slug: "internship", subtitle: "Hands-on, non-stipendiary internships for students and recent graduates.", sections: [
    { type: "cards", props: { title: "Programme at a glance", columns: "4", items: [
      { title: "Eligibility", text: "UG, PG, M.Phil. or Ph.D. students (any year) and recent graduates, with at least 55% in the last completed degree/semester.", icon: "GraduationCap" },
      { title: "Duration", text: "4 to 12 weeks — flexible by mutual agreement.", icon: "CalendarDays" },
      { title: "Mode", text: "Online, offline or hybrid depending on the project.", icon: "Globe" },
      { title: "Certificate", text: "Internship Completion Certificate on successful completion. No stipend is offered.", icon: "Award" },
    ] } },
    { type: "richText", props: { title: "Focus areas for interns", html: "<ul><li>Student mental health, career guidance & life skills</li><li>Academic and digital well-being</li><li>Gender equity & women's empowerment</li><li>Women's mental health & psychosocial support</li><li>Employability skills & community outreach</li><li>Research, impact assessment, content development & advocacy</li></ul><p>Disciplines include Development Studies, Economics, Social Sciences, Psychology, Sociology, Social Work, Education, Mass Communication, Management, Engineering, Health Studies, Environmental Science, Geography, Architecture & Design and more.</p>" } },
    { type: "form", props: { title: "Apply for the internship", text: "Share your details and a link to your CV. Questions? Write to info@ccraf.com or call +91 77372 24701.", kind: "internship", bg: "soft" } },
  ] },
  { title: "Join as a Volunteer", slug: "join-now", subtitle: "Give your time and skills — at sessions, drives and events.", sections: [{ type: "form", props: { title: "Volunteer with CCRAF", kind: "volunteer" } }, { type: "membersWall", props: { title: "Meet our volunteers", kinds: ["volunteer"], limit: 12, bg: "soft" } }] },
  { title: "Join as a Partner", slug: "join-as-a-partner", subtitle: "CSR, institutions and NGOs — let's scale what works, together.", sections: [{ type: "partners", props: { title: "Our partners" } }, { type: "form", props: { title: "Partner with us", kind: "partner", bg: "soft" } }] },
  { title: "Get Involved", slug: "get-involved", subtitle: "There are many ways to be part of the change.", sections: [{ type: "getInvolved", props: {} }] },
  { title: "Our Partners", slug: "partners", subtitle: "Together we go further.", sections: [{ type: "richText", props: { html: "<p>We collaborate with government departments, foundations and institutions to take our programmes to scale.</p>" } }, { type: "partners", props: {} }, { type: "form", props: { title: "Partner with us", kind: "partner" } }] },
  { title: "Blog", slug: "blog", subtitle: "Field notes, learnings and stories of change.", sections: [{ type: "postsList", props: { showSearch: true, showFilters: true } }] },
  { title: "Contact Us", slug: "contact", subtitle: "We'd love to hear from you.", sections: [{ type: "contactInfo", props: { showMap: true } }] },
  { title: "Live Updates", slug: "updates", subtitle: "New campaigns, events and news — as they happen.", sections: [{ type: "updatesFeed", props: {} }] },
  { title: "Transparency & Policies", slug: "transparency", subtitle: "Accountability is at the heart of everything we do.", sections: [
    { type: "richText", props: { html: "<h2>Registration & certification</h2><p>CCRAF is a registered Section 8 not-for-profit company holding 12A, 80G and CSR-1 registrations. See the <a href=\"/certification\">certificates</a>.</p><h2>Financial transparency</h2><p>Every online donation instantly generates a digital receipt. We publish newsletters and reports on our work.</p><h2>Policies</h2><ul><li>Child Protection Policy</li><li>Prevention of Sexual Harassment (POSH) Policy</li><li>Data Privacy Policy — see <a href=\"/privacy-policy\">Privacy Policy</a></li><li>Donation & Refund Policy — see <a href=\"/refund-policy\">Refund Policy</a></li></ul>" } },
    { type: "publications", props: { title: "Documents", kind: "Certificate" } },
    { type: "faq", props: { title: "Frequently asked questions", bg: "soft" } },
  ] },
  { title: "Privacy Policy", slug: "privacy-policy", sections: [{ type: "richText", props: { html: "<h2>Privacy Policy</h2><p>We respect your privacy. Information you share with us (name, email, phone, PAN, address) is used only to process donations, issue receipts, respond to you and share updates you subscribe to. We never sell your data.</p><h3>Payments</h3><p>Online payments are processed securely by our payment partner (Razorpay). We do not store card or bank details.</p><h3>Contact</h3><p>For any privacy request write to info@ccraf.com.</p>" } }] },
  { title: "Terms of Use", slug: "terms", sections: [{ type: "richText", props: { html: "<h2>Terms of Use</h2><p>By using this website you agree to use it lawfully. Content is © CCRAF unless stated otherwise.</p>" } }] },
  { title: "Donation & Refund Policy", slug: "refund-policy", sections: [{ type: "richText", props: { html: "<h2>Donation & Refund Policy</h2><p>Donations are voluntary and generally non-refundable. If you donated by mistake or were charged twice, email info@ccraf.com within 7 days with your receipt number and we will refund to the original payment method.</p>" } }] },
  // Templates appended under every detail page of that type (edit to add sections to all of them at once)
  { title: "Template: cause detail pages", slug: "template-cause", showBanner: false, sections: [{ type: "campaigns", props: { title: "More causes you can support", limit: 3, bg: "soft" } }] },
  { title: "Template: blog post pages", slug: "template-post", showBanner: false, sections: [{ type: "newsletter", props: { title: "Enjoyed this story?", text: "Get new stories in your inbox." } }] },
  { title: "Template: event pages", slug: "template-event", showBanner: false, sections: [{ type: "events", props: { title: "More events & projects", limit: 4, bg: "soft" } }] },
  { title: "Template: focus area pages", slug: "template-focus-area", showBanner: false, sections: [{ type: "campaigns", props: { title: "Causes you can support", limit: 3, bg: "soft" } }] },
];

export const SYSTEM_MAP = Object.fromEntries(SYSTEM_PAGES.map((p) => [p.slug, p]));
