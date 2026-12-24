// Page-builder section catalogue. Each section type lists its editable fields.
import type { Field } from "./resources";

export type SectionDef = { type: string; label: string; icon: string; description: string; fields: Field[]; dynamic?: boolean };

const head: Field[] = [
  { name: "eyebrow", label: "Small heading", type: "text" },
  { name: "title", label: "Title", type: "text" },
  { name: "subtitle", label: "Subtitle", type: "textarea" },
];
const limit: Field = { name: "limit", label: "How many to show", type: "number", default: 6 };

export const COMMON_STYLE: Field[] = [
  { name: "bg", label: "Background preset", type: "select", options: ["default", "soft", "surface", "primary", "secondary", "accent", "gradient", "dark", "custom"], default: "default" },
  { name: "bgColor", label: "Custom background colour (when preset = custom)", type: "color" },
  { name: "bgImage", label: "Background image", type: "image" },
  { name: "overlay", label: "Image overlay", type: "select", options: ["none", "light", "dark", "brand"], default: "none" },
  { name: "textColor", label: "Text colour (optional)", type: "color" },
  { name: "align", label: "Heading alignment", type: "select", options: ["center", "left"], default: "center" },
  { name: "width", label: "Content width", type: "select", options: ["normal", "narrow", "wide", "full"], default: "normal" },
  { name: "padding", label: "Spacing", type: "select", options: ["normal", "compact", "large", "none"], default: "normal" },
  { name: "radius", label: "Rounded box with margin", type: "boolean" },
  { name: "titleSize", label: "Heading size", type: "select", options: ["normal", "small", "large"], default: "normal" },
  { name: "cardStyle", label: "Card style inside this section", type: "select", options: ["default", "flat", "outline", "elevated", "glass"], default: "default" },
  { name: "animation", label: "Entrance animation", type: "select", options: ["rise", "fade", "zoom", "slide", "none"], default: "rise" },
  { name: "divider", label: "Bottom divider shape", type: "select", options: ["none", "wave", "curve", "slant"], default: "none" },
  { name: "hideOn", label: "Hide on", type: "select", options: ["none", "mobile", "desktop"], default: "none" },
  { name: "hidden", label: "Hide this section everywhere", type: "boolean" },
  { name: "anchor", label: "Anchor id (for #links)", type: "text" },
  { name: "customClass", label: "Extra CSS classes (advanced)", type: "text" },
];

export const SECTIONS: SectionDef[] = [
  { type: "hero", label: "Hero (3D)", icon: "Sparkles", description: "Big headline with image and animated 3D objects", fields: [
    { name: "eyebrow", label: "Small heading", type: "text" }, { name: "title", label: "Title", type: "text" }, { name: "highlight", label: "Highlighted words", type: "text" },
    { name: "subtitle", label: "Subtitle", type: "textarea" }, { name: "image", label: "Image", type: "image" },
    { name: "primaryLabel", label: "Button 1 text", type: "text" }, { name: "primaryHref", label: "Button 1 link", type: "text" },
    { name: "secondaryLabel", label: "Button 2 text", type: "text" }, { name: "secondaryHref", label: "Button 2 link", type: "text" },
    { name: "images", label: "More slideshow images", type: "gallery" },
    { name: "words", label: "Rotating highlighted words", type: "tags" },
    { name: "showStats", label: "Show impact strip under hero", type: "boolean", default: true },
    { name: "show3D", label: "Show 3D objects (also turn on in Settings → Design)", type: "boolean", default: false },
  ] },
  { type: "parallax", label: "Parallax image band", icon: "Images", description: "Full-width image with a big quote/message and button", fields: [{ name: "eyebrow", label: "Small heading", type: "text" }, { name: "title", label: "Title / quote", type: "textarea" }, { name: "text", label: "Text", type: "textarea" }, { name: "image", label: "Background image", type: "image" }, { name: "buttonLabel", label: "Button text", type: "text" }, { name: "buttonHref", label: "Button link", type: "text" }] },
  { type: "slider", label: "Image slider", icon: "Images", description: "Full-width slides with text", fields: [
    { name: "slides", label: "Slides (title, text, image, href)", type: "json", default: [{ title: "Slide title", text: "", image: "", href: "/donate", button: "Donate" }] },
  ] },
  { type: "whatsNew", label: "What's New strip", icon: "Bell", description: "Latest announcements, posts & events", fields: [{ name: "title", label: "Title", type: "text" }] },
  { type: "pageBanner", label: "Page banner", icon: "Sparkles", description: "Coloured title banner with breadcrumb", fields: [{ name: "title", label: "Title", type: "text" }, { name: "subtitle", label: "Subtitle", type: "textarea" }, { name: "image", label: "Background image", type: "image" }] },
  { type: "timeline", label: "Timeline / Journey", icon: "CalendarDays", description: "Year-by-year milestones", fields: [...head, { name: "items", label: "Milestones (year, title, text)", type: "json", default: [{ year: "2025", title: "Milestone", text: "" }] }] },
  { type: "causesList", label: "All causes (with filters)", icon: "HandHeart", description: "Full list of causes with category filter", dynamic: true, fields: [...head, { name: "showFilters", label: "Show category filter", type: "boolean", default: true }] },
  { type: "postsList", label: "All blog posts (search + filters)", icon: "Newspaper", description: "Blog listing with search & categories", dynamic: true, fields: [...head, { name: "showSearch", label: "Show search", type: "boolean", default: true }, { name: "showFilters", label: "Show category filter", type: "boolean", default: true }, { name: "category", label: "Only category", type: "text" }] },
  { type: "eventsList", label: "All events & projects", icon: "CalendarDays", description: "Events listing with type filter", dynamic: true, fields: [...head, { name: "showFilters", label: "Show filter", type: "boolean", default: true }, { name: "kind", label: "Only type", type: "select", options: ["", "event", "project"] }] },
  { type: "teamGroups", label: "Team by groups", icon: "Users", description: "All team members grouped (Founder, Advisory, Core, Resource)", dynamic: true, fields: [...head, { name: "groups", label: "Groups to show (blank = all)", type: "tags" }] },
  { type: "mediaGallery", label: "Media centre", icon: "Images", description: "Videos, photo gallery & press", dynamic: true, fields: [...head, { name: "showVideos", label: "Videos", type: "boolean", default: true }, { name: "showPhotos", label: "Photos", type: "boolean", default: true }, { name: "showPress", label: "Press", type: "boolean", default: true }] },
  { type: "jobsList", label: "Job / internship openings", icon: "Briefcase", description: "Openings with apply form", dynamic: true, fields: [...head, { name: "kind", label: "Only type", type: "select", options: ["", "Job", "Internship", "Fellowship", "Volunteer role"] }, { name: "showForm", label: "Show application form", type: "boolean", default: true }, { name: "formKind", label: "Form type", type: "select", options: ["career", "internship", "volunteer", "partner"], default: "career" }] },
  { type: "getInvolved", label: "Get involved (ways + form)", icon: "HeartHandshake", description: "Volunteer / partner / intern / donate cards with form", fields: [...head] },
  { type: "contactInfo", label: "Contact details + form", icon: "Phone", description: "Phone, email, address cards, form and map", fields: [...head, { name: "showMap", label: "Show map", type: "boolean", default: true }] },
  { type: "updatesFeed", label: "Live updates feed", icon: "Bell", description: "Real-time notifications timeline", dynamic: true, fields: [...head, { name: "limit", label: "How many", type: "number", default: 30 }] },
  { type: "donateForm", label: "Donation form", icon: "Heart", description: "Full donation form with Razorpay / UPI / bank", fields: [{ name: "eyebrow", label: "Small heading", type: "text" }, { name: "title", label: "Title", type: "text" }, { name: "highlight", label: "Highlighted words", type: "text" }, { name: "subtitle", label: "Text", type: "textarea" }, { name: "showTrust", label: "Show trust badges", type: "boolean", default: true }] },
  { type: "instagram", label: "Instagram live feed", icon: "Images", description: "Latest Instagram posts (auto-updates)", fields: [...head, { name: "limit", label: "How many posts", type: "number", default: 8 }, { name: "postUrls", label: "Pinned post/reel URLs (used if no API token)", type: "tags" }] },
  { type: "donorWall", label: "Donor wall (approved supporters)", icon: "Heart", description: "Names & messages of donors you approved", dynamic: true, fields: [...head, { name: "limit", label: "How many", type: "number", default: 12 }, { name: "showAmount", label: "Show amounts", type: "boolean", default: true }, { name: "layout", label: "Layout", type: "select", options: ["grid", "marquee"], default: "grid" }] },
  { type: "membersWall", label: "Volunteers & members (approved)", icon: "Users", description: "People who joined through the website forms and you approved", dynamic: true, fields: [...head, { name: "kinds", label: "Show types (volunteer, internship, career, partner)", type: "tags", default: ["volunteer", "internship"] }, { name: "limit", label: "How many", type: "number", default: 12 }] },
  { type: "logos", label: "Logo strip", icon: "Images", description: "A row of logos (supporters, media, certifications) you upload", fields: [...head, { name: "items", label: "Logos (image, name, href)", type: "json", default: [{ image: "", name: "Logo name", href: "" }] }, { name: "scroll", label: "Auto-scroll", type: "boolean", default: true }] },
  { type: "stats", label: "Impact numbers", icon: "BarChart3", description: "Animated counters from Impact Numbers", dynamic: true, fields: head },
  { type: "focusAreas", label: "Focus areas", icon: "Target", description: "Grid of programmes", dynamic: true, fields: [...head, { name: "donateImage", label: "Donate card background photo", type: "image" }] },
  { type: "campaigns", label: "Causes / donate cards", icon: "HandHeart", description: "Fundraising campaigns with progress", dynamic: true, fields: [...head, limit, { name: "featuredOnly", label: "Featured only", type: "boolean" }, { name: "layout", label: "Layout", type: "select", options: ["carousel", "grid"], default: "carousel" }] },
  { type: "donateStrip", label: "Quick donate", icon: "Heart", description: "Amount buttons that open the donate page", fields: head },
  { type: "posts", label: "Blog posts", icon: "Newspaper", description: "Latest stories", dynamic: true, fields: [...head, limit, { name: "category", label: "Only category", type: "text" }] },
  { type: "upcomingEvent", label: "Upcoming event promotion", icon: "Megaphone", description: "Highlighted banner with countdown for events marked 'Promote on home page'. Hides itself when there is none.", dynamic: true, fields: [{ name: "heading", label: "Badge text", type: "text", default: "Upcoming event" }] },
  { type: "events", label: "Events & projects", icon: "CalendarDays", description: "Latest events", dynamic: true, fields: [...head, limit] },
  { type: "testimonials", label: "Testimonials", icon: "Quote", description: "Feedback carousel", dynamic: true, fields: head },
  { type: "partners", label: "Partners", icon: "Handshake", description: "Partner logos", dynamic: true, fields: head },
  { type: "team", label: "Team", icon: "Users", description: "Team members", dynamic: true, fields: [...head, { name: "group", label: "Only group (blank = all)", type: "select", options: ["", "Founder", "Advisory Team", "Resource Person", "Core Team"] }] },
  { type: "gallery", label: "Photo gallery", icon: "Images", description: "Media gallery grid", dynamic: true, fields: [...head, limit, { name: "album", label: "Album", type: "text" }] },
  { type: "publications", label: "Publications / documents", icon: "BookOpen", description: "Newsletters, best practices, certificates, reports", dynamic: true, fields: [...head, limit, { name: "kind", label: "Only type", type: "select", options: ["", "Newsletter", "Best Practices", "Annual Report", "Research", "Certificate", "Policy"] }] },
  { type: "faq", label: "FAQ", icon: "HelpCircle", description: "Questions from FAQs", dynamic: true, fields: head },
  { type: "richText", label: "Text block", icon: "FileText", description: "Formatted text", fields: [{ name: "title", label: "Title", type: "text" }, { name: "html", label: "Content", type: "richtext" }, { name: "narrow", label: "Narrow column", type: "boolean", default: true }] },
  { type: "imageText", label: "Image + text", icon: "Images", description: "Two-column feature", fields: [
    ...head.slice(0, 2), { name: "html", label: "Text", type: "richtext" }, { name: "image", label: "Image", type: "image" },
    { name: "imageSide", label: "Image side", type: "select", options: ["left", "right"], default: "right" },
    { name: "buttonLabel", label: "Button text", type: "text" }, { name: "buttonHref", label: "Button link", type: "text" },
  ] },
  { type: "cards", label: "Feature cards", icon: "LayoutDashboard", description: "Cards with icon, text and link", fields: [
    ...head, { name: "columns", label: "Columns", type: "select", options: ["2", "3", "4"], default: "3" },
    { name: "items", label: "Cards (title, text, icon, image, href)", type: "json", default: [{ title: "Card", text: "Text", icon: "Heart" }] },
  ] },
  { type: "cta", label: "Call to action", icon: "Megaphone", description: "Colourful banner with buttons", fields: [
    { name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea" },
    { name: "buttonLabel", label: "Button text", type: "text" }, { name: "buttonHref", label: "Button link", type: "text" },
    { name: "secondaryLabel", label: "Button 2 text", type: "text" }, { name: "secondaryHref", label: "Button 2 link", type: "text" }, { name: "image", label: "Background image", type: "image" },
  ] },
  { type: "quote", label: "Quote", icon: "Quote", description: "Founder / leader quote", fields: [{ name: "quote", label: "Quote", type: "textarea" }, { name: "author", label: "Author", type: "text" }, { name: "role", label: "Role", type: "text" }, { name: "image", label: "Photo", type: "image" }] },
  { type: "youtube", label: "YouTube channel", icon: "Play", description: "Latest videos from your channel: big player, thumbnails and arrows (auto-updates)", fields: [...head, { name: "limit", label: "How many videos", type: "number", default: 12 }] },
  { type: "video", label: "Video", icon: "Sparkles", description: "YouTube video", fields: [{ name: "title", label: "Title", type: "text" }, { name: "url", label: "YouTube URL", type: "url" }] },
  { type: "newsletter", label: "Newsletter signup", icon: "Mail", description: "Email subscribe box", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea" }] },
  { type: "form", label: "Form", icon: "ClipboardList", description: "Contact / volunteer / partner / internship form", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Intro", type: "textarea" }, { name: "kind", label: "Form type", type: "select", options: ["contact", "volunteer", "partner", "internship", "career"], default: "contact" }] },
  { type: "map", label: "Map & contact", icon: "MapPin", description: "Google map with contact details", fields: [{ name: "title", label: "Title", type: "text" }] },
  { type: "html", label: "Custom HTML", icon: "FileText", description: "Embed any HTML (iframes, widgets)", fields: [{ name: "html", label: "HTML", type: "textarea" }] },
  { type: "spacer", label: "Spacer", icon: "LayoutDashboard", description: "Empty space", fields: [{ name: "height", label: "Height (px)", type: "number", default: 40 }] },
];

export const SECTION_MAP = Object.fromEntries(SECTIONS.map((s) => [s.type, s]));
