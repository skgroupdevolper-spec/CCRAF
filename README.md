# CCRAF — Website, Donations & Admin CMS

Full-stack **Next.js 16** web app for the **Centre for Community Resilience and Advocacy Foundation (CCRAF)**. The structure is inspired by reliancefoundation.org (mega-menus, focus-area hubs, impact stats, What's New, publications), and the content comes from ccraf.com.

## Features

**Public website**
- Colourful, fast design with a **3D animated hero** (react-three-fiber, lazy-loaded and skipped on low-power devices) and scroll animations.
- **Feels like an app on mobile**: bottom tab bar with a centre Donate button, slide-in menu, installable **PWA** and an offline page.
- Pages: Home, About, Team, Focus Areas (+ detail), Causes (+ detail with live progress and recent donors), Donate, Blog (+ categories, search, share), Events & Projects, Media (photos, YouTube, press), Publications, Careers & Internships, Get Involved (volunteer, partner, intern), Contact, Live Updates, Transparency, Privacy, Terms, Refund. You can also create any number of custom pages.
- **Real-time**: live "Priya just donated ₹1,000" toasts. Announcements and adverts can show as a **popup, banner, scrolling ticker or toast**, and can be pushed instantly to everyone currently on the site.
- WhatsApp button, newsletter signup, SEO metadata and Google Analytics.

**Every page is editable**
- All 30+ pages are built from sections in *Admin → Pages*: Home, About, Our Team, Advisory/Core/Resource teams, Certification, Focus Areas, Support Transformation (causes), Donate, Newsletter, Best Practices, Publications, Events, Testimonials, Media, Career, Internship, Join as Volunteer/Partner, Get Involved, Partners, Blog, Contact, Live Updates, Transparency, Privacy, Terms and Refund. Even the listings and the donation form are sections.
- **40 section types.** Each has styling options: background preset or custom colour, background image with overlay, text colour, left/centre headings, content width, spacing, rounded box, hide on mobile/desktop, anchor id and extra CSS classes. Each page also accepts custom CSS.
- Pages named `template-cause`, `template-post`, `template-event` and `template-focus-area` add their sections under **every** detail page of that type.
- Old ccraf.com URLs (`/about-ccraf`, `/our-stories`, `/focus-area/...`, `/support-a-cause`, `/product/...`) redirect to the new pages.

**Donor Wall: "Hearts Behind the Change"**
- Donors can leave a message and choose to appear on the wall. Nothing is shown until you approve it with the *Approved for donor wall* toggle in *Admin → Donations*. The dashboard shows how many are waiting.
- The wall shows on Home, Causes, Donate and each cause page.

**Instagram live feed**
- Paste a long-lived token in *Admin → Settings → Instagram, Features & SEO* and press *Save & test*. The latest posts appear and refresh every few minutes, and the token renews itself automatically.
- Without a token, the feed shows Instagram posts you pin in the section, or a "Follow @ccraf_india" card.

**Payments (India)**
- **Razorpay** checkout (UPI, GPay, PhonePe, Paytm, cards, netbanking, wallets). Payments are checked with a server-side signature plus a **webhook**.
- **Direct UPI QR**: the QR code is generated automatically with the amount filled in, and phones get a deep link to open their UPI app. **Bank transfer** is also supported. In both cases the donor submits a UTR and an admin verifies it.
- Instant **80G receipt** page (printable / save as PDF), auto receipt numbers, PAN capture.
- **Demo mode**: if no Razorpay keys are set, payments are simulated so you can test end to end.

**Admin dashboard** (`/admin`)
- Live KPIs, a monthly donations chart, top causes and an activity feed, with real-time notifications (bell + sound).
- Add, edit, delete, duplicate, search, filter and export to CSV for: Pages, Blog, Categories, Focus Areas, Causes, Donations, Events, Team, Testimonials, Partners, Impact Numbers, Media Gallery, Publications, Announcements & Ads, FAQs, Careers, Applications, Messages, Subscribers, Notifications, Media Library and Admin Users (admin and editor roles).
- **Page builder**: 25 section types (hero, slider, stats, causes, cards, image+text, CTA, video, forms, map, custom HTML…). You can add, reorder, hide or duplicate sections and set each one's background and spacing.
- **Design settings**: every colour, heading/body font (Google Fonts, Hindi-friendly), font size, heading scale, corner radius, button style, 3D/animation toggles, custom CSS, quick palettes and a live preview.
- **Header & menus**: logo, top bar, CTA button, mega-menu editor, mobile bottom bar. **Footer**: text, columns, links.
- **Payments**: Razorpay keys and webhook secret, UPI ID/QR, bank details, preset amounts, 80G/12A/PAN details.
- **Email / SMTP**: any SMTP provider (Gmail, Zoho, Hostinger, SES, Brevo…), a test button, editable templates (receipt, auto-replies, welcome) and admin alerts.
- **Email broadcast** newsletter to all subscribers. Uploads and media library, rich-text editor.

## Run it live in one click

| Option | Link | Notes |
|---|---|---|
| **GitHub Codespaces** (fastest demo) | [![Open in Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/skgroupdevolper-spec/ccraf) | Opens in the browser, installs and starts by itself (~2 min), then shows a link to the running site. |
| **Render** (permanent free URL) | [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/skgroupdevolper-spec/ccraf) | Every feature works. On the free plan the data resets when the service restarts, so add a disk for real use. |
| **Vercel** | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/skgroupdevolper-spec/ccraf&env=AUTH_SECRET,ADMIN_EMAIL,ADMIN_PASSWORD) | Good for a demo. For real use, set `DATABASE_URL` to a free Turso database so data persists. |

Admin login after deploy: `/admin` with `admin@ccraf.com` / `Admin@12345` (or the values you set).

## Quick start

```bash
npm install
cp .env.example .env        # set AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, NEXT_PUBLIC_SITE_URL
npm run dev                 # http://localhost:3000  ·  admin: http://localhost:3000/admin
```
On first run the database is created automatically and filled with CCRAF content.
Default login: `admin@ccraf.com` / `Admin@12345` (from `.env`). **Change it** under *My profile*.

Production: `npm run build && npm start` (Node 20+). To start over with fresh content: `npm run seed` (deletes the local DB).

## Deployment

- **VPS / Docker / Render / Railway (recommended)**: everything works, including real-time streaming and local uploads (`data/`). Keep the `data/` folder on a persistent disk.
- **Vercel / serverless**: set `DATABASE_URL=libsql://…` + `DATABASE_AUTH_TOKEN` (a free Turso database). On serverless, live notifications fall back to polling, and uploads need a persistent disk, so paste image URLs or use a VPS.

## Going live with payments
1. In Razorpay, complete KYC and copy the **Key ID / Key Secret** into *Admin → Settings → Payments*.
2. Add a webhook `https://YOUR-DOMAIN/api/razorpay/webhook` (events: `payment.captured`, `payment.failed`, `order.paid`) and paste its secret.
3. Turn **Demo mode off**.
4. Fill in your real UPI ID, bank details, PAN and 80G/12A numbers.

## Use your own copies of the ccraf.com images and logo
Images, PDFs and the logo still load from ccraf.com at first. After deploying, run this once:
```bash
npm run import-images
```
It downloads every file to `data/uploads/ccraf/`, adds the files to the Media Library and switches the whole site to the local copies.

## Content to replace
The team (33 people), the 9 testimonials, the certificates, the newsletters and the About/Journey text come from ccraf.com. The testimonials are short summaries: paste the full original text in *Admin → Testimonials*. **Impact numbers are demo figures** (ccraf.com shows 0+), so update them in *Admin → Impact Numbers*. Team photos are empty because ccraf.com has none; upload them in *Admin → Team*. Images currently load from ccraf.com; upload your own any time.

## Tech
Next.js 16 (App Router, Turbopack) · React 19 · Tailwind CSS 4 · libSQL/SQLite · jose (JWT auth) · bcrypt · Nodemailer · Razorpay Orders API · three.js / react-three-fiber · Server-Sent Events.
