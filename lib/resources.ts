// Central registry of every content type. It drives the database tables,
// the admin CRUD screens and the admin API — add a field here and it appears everywhere.

export type FieldType =
  | "text" | "textarea" | "richtext" | "image" | "file" | "number" | "boolean"
  | "select" | "date" | "datetime" | "json" | "color" | "tags" | "gallery" | "email" | "url" | "slug" | "password";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  list?: boolean; // show as a column in the admin table
  help?: string;
  default?: unknown;
  from?: string; // slug source field
  readOnly?: boolean;
}

export interface Resource {
  key: string;
  label: string;
  singular: string;
  icon: string; // lucide icon name
  group: "Content" | "Fundraising" | "People" | "Engagement" | "System";
  fields: Field[];
  sort?: string;
  searchable?: string[];
  publicPath?: (row: Record<string, unknown>) => string;
  noCreate?: boolean;
  exportable?: boolean;
}

const seo: Field[] = [
  { name: "seoTitle", label: "SEO title", type: "text" },
  { name: "seoDescription", label: "SEO description", type: "textarea" },
];

export const RESOURCES: Resource[] = [
  {
    key: "pages", label: "Pages", singular: "Page", icon: "FileText", group: "Content", sort: "title ASC",
    searchable: ["title", "slug"],
    publicPath: (r) => (r.slug === "home" ? "/" : `/${r.slug}`),
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "slug", label: "URL slug", type: "slug", from: "title", required: true, list: true, help: "Use 'home' for the home page. Nested URLs allowed, e.g. about-us/our-story" },
      { name: "subtitle", label: "Subtitle (page banner)", type: "textarea" },
      { name: "bannerImage", label: "Banner image", type: "image" },
      { name: "showBanner", label: "Show page banner", type: "boolean", default: true },
      { name: "sections", label: "Sections", type: "json", default: [] },
      { name: "published", label: "Published", type: "boolean", default: true, list: true },
      { name: "customCss", label: "Custom CSS for this page (advanced)", type: "textarea" },
      ...seo,
    ],
  },
  {
    key: "posts", label: "Blog & Stories", singular: "Post", icon: "Newspaper", group: "Content", sort: "publishedAt DESC",
    searchable: ["title", "category", "excerpt"], publicPath: (r) => `/blog/${r.slug}`,
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "slug", label: "Slug", type: "slug", from: "title", required: true },
      { name: "category", label: "Category", type: "text", list: true, help: "Must match a category name" },
      { name: "excerpt", label: "Excerpt", type: "textarea" },
      { name: "cover", label: "Cover image", type: "image" },
      { name: "content", label: "Content", type: "richtext" },
      { name: "author", label: "Author", type: "text", default: "CCRAF Team" },
      { name: "tags", label: "Tags", type: "tags" },
      { name: "featured", label: "Featured", type: "boolean", list: true },
      { name: "published", label: "Published", type: "boolean", default: true, list: true },
      { name: "publishedAt", label: "Publish date", type: "date", list: true },
      ...seo,
    ],
  },
  {
    key: "categories", label: "Categories", singular: "Category", icon: "Tags", group: "Content", sort: "name ASC",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, list: true },
      { name: "slug", label: "Slug", type: "slug", from: "name", required: true, list: true },
      { name: "type", label: "Used for", type: "select", options: ["post", "cause", "event"], default: "post", list: true },
      { name: "color", label: "Color", type: "color", default: "#f97316", list: true },
      { name: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    key: "programs", label: "Focus Areas", singular: "Focus Area", icon: "Target", group: "Content", sort: "sortOrder ASC",
    publicPath: (r) => `/focus-areas/${r.slug}`,
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "slug", label: "Slug", type: "slug", from: "title", required: true },
      { name: "icon", label: "Icon", type: "select", options: ["Brain", "HeartHandshake", "GraduationCap", "Users", "Megaphone", "Leaf", "Home", "Stethoscope", "Baby", "Sprout", "HandHeart", "BookOpen"], default: "HeartHandshake", list: true },
      { name: "color", label: "Accent color", type: "color", default: "#f97316", list: true },
      { name: "summary", label: "Summary", type: "textarea" },
      { name: "image", label: "Image", type: "image" },
      { name: "content", label: "Details", type: "richtext" },
      { name: "highlights", label: "Key activities (one per tag)", type: "tags" },
      { name: "sortOrder", label: "Order", type: "number", default: 0, list: true },
      { name: "published", label: "Published", type: "boolean", default: true },
    ],
  },
  {
    key: "campaigns", label: "Causes / Campaigns", singular: "Cause", icon: "HandHeart", group: "Fundraising", sort: "sortOrder ASC",
    searchable: ["title", "category"], publicPath: (r) => `/causes/${r.slug}`,
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "slug", label: "Slug", type: "slug", from: "title", required: true },
      { name: "category", label: "Category", type: "text", list: true },
      { name: "summary", label: "Short summary", type: "textarea" },
      { name: "image", label: "Image", type: "image" },
      { name: "content", label: "Story", type: "richtext" },
      { name: "goal", label: "Goal (₹)", type: "number", default: 100000, list: true },
      { name: "raised", label: "Raised online (₹, auto)", type: "number", default: 0, list: true, help: "Updated automatically on every successful donation" },
      { name: "offlineRaised", label: "Raised offline (₹)", type: "number", default: 0 },
      { name: "suggestedAmounts", label: "Suggested amounts", type: "tags", default: ["500", "1000", "2500", "5000"] },
      { name: "impactNote", label: "Impact line", type: "text", help: "e.g. ₹1,000 = school kit for 2 children" },
      { name: "endDate", label: "End date", type: "date" },
      { name: "featured", label: "Featured", type: "boolean", list: true },
      { name: "active", label: "Accepting donations", type: "boolean", default: true, list: true },
      { name: "sortOrder", label: "Order", type: "number", default: 0 },
    ],
  },
  {
    key: "donations", label: "Donations", singular: "Donation", icon: "IndianRupee", group: "Fundraising", sort: "id DESC",
    searchable: ["name", "email", "phone", "receiptNo", "orderId", "paymentId", "utr"], exportable: true,
    fields: [
      { name: "receiptNo", label: "Receipt #", type: "text", list: true },
      { name: "name", label: "Donor name", type: "text", required: true, list: true },
      { name: "email", label: "Email", type: "email", list: true },
      { name: "phone", label: "Phone", type: "text" },
      { name: "amount", label: "Amount (₹)", type: "number", required: true, list: true },
      { name: "campaignId", label: "Cause ID", type: "number" },
      { name: "campaignTitle", label: "Cause", type: "text", list: true },
      { name: "method", label: "Method", type: "select", options: ["razorpay", "upi", "bank", "cash", "cheque", "demo"], list: true },
      { name: "status", label: "Status", type: "select", options: ["created", "pending", "paid", "failed", "refunded"], default: "pending", list: true },
      { name: "pan", label: "PAN (for 80G)", type: "text" },
      { name: "address", label: "Address", type: "textarea" },
      { name: "anonymous", label: "Anonymous", type: "boolean" },
      { name: "message", label: "Donor's message / comment", type: "textarea" },
      { name: "showOnWall", label: "Donor agreed to appear on donor wall", type: "boolean" },
      { name: "wallApproved", label: "Approved for donor wall", type: "boolean", list: true, help: "Turn on to show this donor's name and message publicly on the Donor Wall" },
      { name: "orderId", label: "Razorpay order ID", type: "text", readOnly: true },
      { name: "paymentId", label: "Payment ID", type: "text", readOnly: true, list: true, help: "Filled in automatically by Razorpay when the donor completes the payment (starts with pay_)." },
      { name: "utr", label: "UTR / Ref no.", type: "text" },
      { name: "token", label: "Receipt token", type: "text", readOnly: true },
      { name: "paidAt", label: "Paid at", type: "datetime" },
    ],
  },
  {
    key: "events", label: "Events & Projects", singular: "Event", icon: "CalendarDays", group: "Content", sort: "date DESC",
    publicPath: (r) => `/events/${r.slug}`,
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "slug", label: "Slug", type: "slug", from: "title", required: true },
      { name: "kind", label: "Type", type: "select", options: ["event", "project"], default: "event", list: true },
      { name: "date", label: "Date", type: "date", list: true },
      { name: "location", label: "Location", type: "text", list: true },
      { name: "summary", label: "Summary", type: "textarea" },
      { name: "image", label: "Image", type: "image" },
      { name: "content", label: "Details", type: "richtext" },
      { name: "gallery", label: "Gallery", type: "gallery" },
      { name: "time", label: "Time (e.g. 10:00 AM)", type: "text" },
      { name: "registrationUrl", label: "Registration link", type: "url" },
      { name: "promote", label: "Promote on home page as Upcoming Event", type: "boolean", default: false, list: true, help: "Shows a highlighted banner with a live countdown on the home page until the event date passes." },
      { name: "promoBanner", label: "Promotion banner / poster (optional — any shape, shown whole)", type: "image" },
      { name: "promoTagline", label: "Promotion tagline (optional, short)", type: "text" },
      { name: "published", label: "Published", type: "boolean", default: true, list: true },
    ],
  },
  {
    key: "team", label: "Team", singular: "Member", icon: "Users", group: "People", sort: "sortOrder ASC",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, list: true },
      { name: "role", label: "Role / designation", type: "text", list: true },
      { name: "groupName", label: "Group", type: "select", options: ["Advisory Team", "Resource Person", "Core Team", "Founder"], default: "Core Team", list: true },
      { name: "photo", label: "Photo", type: "image", list: true },
      { name: "bio", label: "Bio", type: "textarea" },
      { name: "linkedin", label: "LinkedIn URL", type: "url" },
      { name: "email", label: "Email", type: "email" },
      { name: "sortOrder", label: "Order", type: "number", default: 0 },
    ],
  },
  {
    key: "testimonials", label: "Testimonials", singular: "Testimonial", icon: "Quote", group: "Content", sort: "sortOrder ASC",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, list: true },
      { name: "role", label: "Role / place", type: "text", list: true },
      { name: "quote", label: "Quote", type: "textarea", required: true },
      { name: "photo", label: "Photo (optional)", type: "image" },
      { name: "icon", label: "Icon (shown if there is no photo; leave empty for initials)", type: "select", options: ["", "User", "GraduationCap", "School", "HeartHandshake", "Stethoscope", "Briefcase", "Users", "Award", "Smile", "Building2", "BookOpen"], default: "" },
      { name: "sortOrder", label: "Order", type: "number", default: 0 },
    ],
  },
  {
    key: "partners", label: "Partners", singular: "Partner", icon: "Handshake", group: "People", sort: "sortOrder ASC",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, list: true },
      { name: "logo", label: "Logo", type: "image" },
      { name: "url", label: "Website", type: "url", list: true },
      { name: "category", label: "Type", type: "select", options: ["", "Government", "Foundation / Trust", "NGO / Civil Society", "Academic / University", "CSR / Corporate", "International", "Other"], default: "", list: true },
      { name: "since", label: "Partner since (year)", type: "text" },
      { name: "about", label: "Short about (public, 1–3 sentences)", type: "textarea" },
      { name: "areas", label: "Working together on (comma separated)", type: "text", help: "e.g. Mental health, Life skills, Women empowerment" },
      { name: "sortOrder", label: "Order", type: "number", default: 0 },
    ],
  },
  {
    key: "stats", label: "Impact Numbers", singular: "Stat", icon: "BarChart3", group: "Content", sort: "sortOrder ASC",
    fields: [
      { name: "label", label: "Label", type: "text", required: true, list: true },
      { name: "value", label: "Number", type: "number", required: true, list: true },
      { name: "suffix", label: "Suffix", type: "text", default: "+", list: true },
      { name: "icon", label: "Icon", type: "select", options: ["Users", "MapPin", "FolderKanban", "Map", "School", "Heart", "Smile", "Award"], default: "Users" },
      { name: "detail", label: "Detail (pop-up text)", type: "textarea" },
      { name: "sortOrder", label: "Order", type: "number", default: 0 },
    ],
  },
  {
    key: "gallery", label: "Media Gallery", singular: "Media item", icon: "Images", group: "Content", sort: "id DESC",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "kind", label: "Type", type: "select", options: ["image", "video", "press"], default: "image", list: true },
      { name: "url", label: "Image / YouTube / article URL", type: "image", help: "For videos paste a YouTube link" },
      { name: "album", label: "Album", type: "text", list: true },
      { name: "caption", label: "Caption", type: "textarea" },
      { name: "date", label: "Date", type: "date" },
    ],
  },
  {
    key: "publications", label: "Publications", singular: "Publication", icon: "BookOpen", group: "Content", sort: "date DESC",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "kind", label: "Type", type: "select", options: ["Newsletter", "Best Practices", "Annual Report", "Research", "Certificate", "Policy"], default: "Newsletter", list: true },
      { name: "summary", label: "Summary", type: "textarea" },
      { name: "cover", label: "Cover", type: "image" },
      { name: "fileUrl", label: "PDF / file", type: "file" },
      { name: "date", label: "Date", type: "date", list: true },
    ],
  },
  {
    key: "announcements", label: "Announcements & Ads", singular: "Announcement", icon: "Megaphone", group: "Engagement", sort: "id DESC",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "message", label: "Message", type: "textarea" },
      { name: "image", label: "Image / poster", type: "image" },
      { name: "display", label: "Show as", type: "select", options: ["popup", "banner", "ticker", "toast"], default: "popup", list: true },
      { name: "ctaText", label: "Button text", type: "text", default: "Learn more" },
      { name: "ctaUrl", label: "Button link", type: "text" },
      { name: "color", label: "Color", type: "color", default: "#f97316" },
      { name: "startAt", label: "Start", type: "datetime" },
      { name: "endAt", label: "End", type: "datetime" },
      { name: "active", label: "Active", type: "boolean", default: true, list: true },
      { name: "pushNow", label: "Push live to visitors on save", type: "boolean", default: true, help: "Sends a real-time notification to everyone browsing the site" },
      { name: "emailSubscribers", label: "Also email all subscribers on save", type: "boolean", default: false },
    ],
  },
  {
    key: "faqs", label: "FAQs", singular: "FAQ", icon: "HelpCircle", group: "Content", sort: "sortOrder ASC",
    fields: [
      { name: "question", label: "Question", type: "text", required: true, list: true },
      { name: "answer", label: "Answer", type: "textarea", required: true },
      { name: "sortOrder", label: "Order", type: "number", default: 0, list: true },
    ],
  },
  {
    key: "jobs", label: "Careers & Internships", singular: "Opening", icon: "Briefcase", group: "People", sort: "id DESC",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "kind", label: "Type", type: "select", options: ["Job", "Internship", "Fellowship", "Volunteer role"], default: "Job", list: true },
      { name: "location", label: "Location", type: "text", list: true },
      { name: "summary", label: "Summary", type: "textarea" },
      { name: "description", label: "Description", type: "richtext" },
      { name: "active", label: "Open", type: "boolean", default: true, list: true },
    ],
  },
  {
    key: "applications", label: "Applications", singular: "Application", icon: "ClipboardList", group: "People", sort: "id DESC",
    searchable: ["name", "email", "kind"], exportable: true,
    fields: [
      { name: "kind", label: "Type", type: "select", options: ["volunteer", "partner", "internship", "career"], list: true },
      { name: "name", label: "Name", type: "text", required: true, list: true },
      { name: "email", label: "Email", type: "email", list: true },
      { name: "phone", label: "Phone", type: "text", list: true },
      { name: "organization", label: "Organisation / college", type: "text" },
      { name: "position", label: "Position", type: "text" },
      { name: "message", label: "Message", type: "textarea" },
      { name: "resumeUrl", label: "Resume / link", type: "url" },
      { name: "details", label: "All form answers", type: "json", readOnly: true },
      { name: "photo", label: "Photo / organisation logo", type: "image", list: true },
      { name: "city", label: "City", type: "text" },
      { name: "role", label: "Shown on website as (role / tagline)", type: "text", help: "e.g. Volunteer · Mental Health Awareness" },
      { name: "status", label: "Status", type: "select", options: ["new", "reviewing", "accepted", "rejected"], default: "new", list: true },
      { name: "published", label: "Approved — show on website", type: "boolean", list: true, help: "Volunteers/interns appear in 'Our Volunteers & Members'; partners appear with their logo in 'Our Partners'" },
    ],
  },
  {
    key: "messages", label: "Contact Messages", singular: "Message", icon: "Mail", group: "Engagement", sort: "id DESC",
    searchable: ["name", "email", "subject"], exportable: true,
    fields: [
      { name: "name", label: "Name", type: "text", required: true, list: true },
      { name: "email", label: "Email", type: "email", list: true },
      { name: "phone", label: "Phone", type: "text" },
      { name: "subject", label: "Subject", type: "text", list: true },
      { name: "message", label: "Message", type: "textarea" },
      { name: "isRead", label: "Read", type: "boolean", list: true },
    ],
  },
  {
    key: "subscribers", label: "Subscribers", singular: "Subscriber", icon: "BellRing", group: "Engagement", sort: "id DESC",
    searchable: ["email", "name"], exportable: true,
    fields: [
      { name: "email", label: "Email", type: "email", required: true, list: true },
      { name: "name", label: "Name", type: "text", list: true },
      { name: "active", label: "Subscribed", type: "boolean", default: true, list: true },
    ],
  },
  {
    key: "notifications", label: "Notifications", singular: "Notification", icon: "Bell", group: "Engagement", sort: "id DESC",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, list: true },
      { name: "body", label: "Body", type: "textarea" },
      { name: "link", label: "Link", type: "text" },
      { name: "audience", label: "Audience", type: "select", options: ["admin", "public"], default: "public", list: true },
      { name: "kind", label: "Kind", type: "select", options: ["info", "donation", "message", "application", "subscriber", "announcement"], default: "info", list: true },
      { name: "isRead", label: "Read", type: "boolean", list: true },
    ],
  },
  {
    key: "media", label: "Media Library", singular: "File", icon: "FolderOpen", group: "System", sort: "id DESC", noCreate: true,
    fields: [
      { name: "name", label: "Name", type: "text", list: true },
      { name: "url", label: "URL", type: "image", list: true },
      { name: "mime", label: "Type", type: "text", list: true },
      { name: "size", label: "Size (bytes)", type: "number", list: true },
    ],
  },
  {
    key: "users", label: "Admin Users", singular: "User", icon: "ShieldCheck", group: "System", sort: "id ASC",
    fields: [
      { name: "name", label: "Name", type: "text", required: true, list: true },
      { name: "email", label: "Email", type: "email", required: true, list: true },
      { name: "role", label: "Role", type: "select", options: ["admin", "editor"], default: "editor", list: true },
      { name: "password", label: "Password (leave blank to keep)", type: "password" },
    ],
  },
];

export const RESOURCE_MAP: Record<string, Resource> = Object.fromEntries(RESOURCES.map((r) => [r.key, r]));

export const JSON_TYPES: FieldType[] = ["json", "tags", "gallery"];
