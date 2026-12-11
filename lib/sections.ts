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
  { name: "bg", label: "Background", type: "select", options: ["default", "soft", "surface", "primary", "secondary", "accent", "gradient", "dark"], default: "default" },
  { name: "padding", label: "Spacing", type: "select", options: ["normal", "compact", "large", "none"], default: "normal" },
  { name: "hidden", label: "Hide this section", type: "boolean" },
  { name: "anchor", label: "Anchor id (for #links)", type: "text" },
];

export const SECTIONS: SectionDef[] = [
  { type: "hero", label: "Hero (3D)", icon: "Sparkles", description: "Big headline with image and animated 3D objects", fields: [
    { name: "eyebrow", label: "Small heading", type: "text" }, { name: "title", label: "Title", type: "text" }, { name: "highlight", label: "Highlighted words", type: "text" },
    { name: "subtitle", label: "Subtitle", type: "textarea" }, { name: "image", label: "Image", type: "image" },
    { name: "primaryLabel", label: "Button 1 text", type: "text" }, { name: "primaryHref", label: "Button 1 link", type: "text" },
    { name: "secondaryLabel", label: "Button 2 text", type: "text" }, { name: "secondaryHref", label: "Button 2 link", type: "text" },
    { name: "show3D", label: "Show 3D objects", type: "boolean", default: true },
  ] },
  { type: "slider", label: "Image slider", icon: "Images", description: "Full-width slides with text", fields: [
    { name: "slides", label: "Slides (title, text, image, href)", type: "json", default: [{ title: "Slide title", text: "", image: "", href: "/donate", button: "Donate" }] },
  ] },
  { type: "whatsNew", label: "What's New strip", icon: "Bell", description: "Latest announcements, posts & events", fields: [{ name: "title", label: "Title", type: "text" }] },
  { type: "stats", label: "Impact numbers", icon: "BarChart3", description: "Animated counters from Impact Numbers", dynamic: true, fields: head },
  { type: "focusAreas", label: "Focus areas", icon: "Target", description: "Grid of programmes", dynamic: true, fields: head },
  { type: "campaigns", label: "Causes / donate cards", icon: "HandHeart", description: "Fundraising campaigns with progress", dynamic: true, fields: [...head, limit, { name: "featuredOnly", label: "Featured only", type: "boolean" }] },
  { type: "donateStrip", label: "Quick donate", icon: "Heart", description: "Amount buttons that open the donate page", fields: head },
  { type: "posts", label: "Blog posts", icon: "Newspaper", description: "Latest stories", dynamic: true, fields: [...head, limit, { name: "category", label: "Only category", type: "text" }] },
  { type: "events", label: "Events & projects", icon: "CalendarDays", description: "Latest events", dynamic: true, fields: [...head, limit] },
  { type: "testimonials", label: "Testimonials", icon: "Quote", description: "Feedback carousel", dynamic: true, fields: head },
  { type: "partners", label: "Partners", icon: "Handshake", description: "Partner logos", dynamic: true, fields: head },
  { type: "team", label: "Team", icon: "Users", description: "Team members", dynamic: true, fields: [...head, { name: "group", label: "Only group (blank = all)", type: "select", options: ["", "Founder", "Advisory Team", "Resource Person", "Core Team"] }] },
  { type: "gallery", label: "Photo gallery", icon: "Images", description: "Media gallery grid", dynamic: true, fields: [...head, limit, { name: "album", label: "Album", type: "text" }] },
  { type: "publications", label: "Publications", icon: "BookOpen", description: "Newsletters & reports", dynamic: true, fields: [...head, limit] },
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
  { type: "video", label: "Video", icon: "Sparkles", description: "YouTube video", fields: [{ name: "title", label: "Title", type: "text" }, { name: "url", label: "YouTube URL", type: "url" }] },
  { type: "newsletter", label: "Newsletter signup", icon: "Mail", description: "Email subscribe box", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea" }] },
  { type: "form", label: "Form", icon: "ClipboardList", description: "Contact / volunteer / partner / internship form", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Intro", type: "textarea" }, { name: "kind", label: "Form type", type: "select", options: ["contact", "volunteer", "partner", "internship", "career"], default: "contact" }] },
  { type: "map", label: "Map & contact", icon: "MapPin", description: "Google map with contact details", fields: [{ name: "title", label: "Title", type: "text" }] },
  { type: "html", label: "Custom HTML", icon: "FileText", description: "Embed any HTML (iframes, widgets)", fields: [{ name: "html", label: "HTML", type: "textarea" }] },
  { type: "spacer", label: "Spacer", icon: "LayoutDashboard", description: "Empty space", fields: [{ name: "height", label: "Height (px)", type: "number", default: 40 }] },
];

export const SECTION_MAP = Object.fromEntries(SECTIONS.map((s) => [s.type, s]));
