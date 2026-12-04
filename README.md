# Aryan Dangi — Official Digital Portfolio

Official responsive full-stack portfolio website for **Aryan Dangi** (*Founder | AI & Digital Technology*) and associated digital studio **Bhopal Website Studio**.

> *"Building Digital Experiences. Engineering the Future."*  
> *"Turning Ideas Into Digital Reality."*

---

## Architecture Overview

- **Frontend**: React 19, TypeScript, Tailwind CSS v4 (Dual Dark & Light themes via `@custom-variant dark`), full English & Hindi bilingual system, semantic HTML, responsive layout across mobile, tablet, and desktop.
- **Backend**: Express (`server.ts`) with SQLite (`better-sqlite3`, WAL mode) storing all editable website settings, projects, services, creative works, blog posts, visitor accounts, email verifications, client project inquiries, owner sessions, and security audit logs.
- **Media Storage**: Uploaded images are saved securely on disk under `/uploads` with MIME/extension allowlists and 5 MB limits (never stored as Base64 inside database records).
- **SEO**: Dynamic `/sitemap.xml`, `/robots.txt` (explicitly disallowing `/owner-vault` and private APIs), dynamic per-page `<title>`, `<meta name="description">`, Open Graph tags, canonical URLs, Google Search Console verification tag support, and Schema.org `Person` / `Organization` JSON-LD.

---

## Public Website Pages

1. `/` — Home
2. `/about` — About Aryan
3. `/journey` — My Journey
4. `/skills` — Technology & Skills
5. `/projects` — Projects
6. `/projects/:slug` — Project Details
7. `/services` — Services & Solutions
8. `/studio` — Bhopal Website Studio
9. `/creative` — Creative Work Gallery (with Lightbox)
10. `/case-studies` — Case Studies
11. `/insights` and `/insights/:slug` — Insights / Blog
12. `/contact` — Contact & Consultation
13. `/privacy-policy` — Privacy Policy & Data Deletion Request
14. `/terms-and-conditions` — Terms & Conditions

---

## Private Owner Dashboard

The private Owner Dashboard is completely excluded from public navigation, footers, homepage links, `sitemap.xml`, and search indexing (`robots.txt` + `noindex, nofollow`).

- **Route**: `/owner-vault`
- **First-Run Setup**: If `OWNER_EMAIL` and `OWNER_PASSWORD` are not configured in environment variables, opening `/owner-vault` presents a one-time Owner Account Setup form that atomically hashes and stores your credentials using salted `scrypt` and permanently locks setup thereafter.
- **Production Override**: Setting `OWNER_EMAIL` and `OWNER_PASSWORD` in your server environment variables always overrides any claimed fallback credentials.
- **Password Re-Authentication**: Reopening the dashboard or locking a session immediately enforces password re-authentication (`HTTP 423 Locked` on all protected `/api/owner/*` endpoints until unlocked).
- **Optional 2FA**: Built-in RFC 6238 TOTP authenticator support inside Security Manager.
- **Contact Visibility Privacy**: WhatsApp (`7389020530` pre-stored in editable settings), Call, and Email public display toggles default to **OFF** until explicitly enabled inside **Owner Dashboard → Contact Settings**.

---

## Environment Variables

Copy `.env.example` to `.env` and configure values as needed (never commit `.env` to Git):

| Variable | Purpose | Required |
| --- | --- | --- |
| `APP_URL` | Public site URL used in `sitemap.xml` and canonical tags | Recommended |
| `OWNER_EMAIL` | Production owner login email override | Recommended for production |
| `OWNER_PASSWORD` | Production owner password override | Recommended for production |
| `SESSION_SECRET` | HMAC key for hashing session tokens (auto-generated if omitted) | Recommended for production |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | SMTP server for sending real email verification codes to visitors | Optional (preview code shown if omitted) |
| `GOOGLE_SITE_VERIFICATION` | Google Search Console meta verification token | Optional |

---

## Local Development & Production Build

```bash
# Install dependencies
npm install

# Run full-stack dev server on http://localhost:3000
npm run dev

# Type-check and build frontend assets
npm run lint
npm run build

# Start production server
NODE_ENV=production npm start
```

---

## Deployment Guidance

This website is a standard Node.js + Express + SQLite application suitable for GitHub and platforms supporting persistent Node.js processes and disk storage (such as Render, Railway, Fly.io, DigitalOcean App Platform, or a Linux VPS behind Nginx/Caddy).

> **Important Note on Hosting & Persistence**: Serverless-only static hosts (such as GitHub Pages or Netlify static hosting) cannot run Express routes or persist SQLite files. Choose a Node.js host with persistent disk volume mounted at `./data` and `./uploads` (some providers require a paid tier for persistent disks; check your provider's pricing before deploying).

---

## Backup & Restore

- **JSON Backup**: Open **Owner Dashboard → Security Manager → Export JSON Backup** to download a full snapshot of settings, content, inquiries, and registered visitors.
- **Full SQLite + Uploads Backup**: Periodically back up the `./data/portfolio.db` file and `./uploads/` directory from your server volume.
- **Restore**: Stop the Node.js process, restore `./data/portfolio.db` and `./uploads/`, and restart the server.
