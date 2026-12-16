# Handover: what RE-BANATEX needs to provide or decide

The website and dashboard are built, tested and ready to deploy. They deliberately contain **no invented company facts**: no made-up statistics, team members, history, contact details, prices or testimonials. The items below need input from RE-BANATEX. Most are entered in the dashboard; nothing needs a developer unless marked **(developer)**.

## 1. Blocked during the build

| Item | Status | What is needed |
| --- | --- | --- |
| **Figma design** | The file could not be opened: the Figma account connected to the build has only a View seat on its own team and no access to the file. Figma returned "could not access the requested file" (checked again at the end of the build). | Share the file (at least "can view") with the account used for development, or export the key screens (home, product listing, product detail, one content page, mobile navigation) as PNGs. The current visual design was created from the brief: forest green and natural fibre tones, a serif display face and a sans body. The design tokens live in `src/app/globals.css` and can be aligned with the Figma file once it is accessible **(developer)**. |
| **Content from www.rebanatex.rw** | The build environment's network did not allow access to the current website, so none of its text or images were reused. | Either allow access so the content can be migrated, or enter it directly in the dashboard (sections 3–5). |

## 2. Accounts and credentials (developer / IT)

- [ ] **Supabase project** (production): run the migrations with `npm run db:push`. **Never run `seed.sql` in production.** Then disable public sign-ups (see README → Deploying).
- [ ] **Vercel project**, with the environment variables from `.env.example` and the domain `www.rebanatex.rw` pointed to it.
- [ ] **Resend account** with a verified sending domain (e.g. `rebanatex.rw`). Set `RESEND_API_KEY` and `EMAIL_FROM` (e.g. `RE-BANATEX <no-reply@rebanatex.rw>`). Without them, nothing is emailed: no staff notifications, visitor confirmations, invitations or password resets. Submissions are still saved and visible in the dashboard.
- [ ] **`IP_HASH_SALT`**: a random 32+ character secret.
- [ ] **First super administrator** account: `npm run admin:create` (see README). Invite everyone else from Dashboard → Staff & roles.

## 3. Company information (Dashboard → Site settings)

- [ ] Legal name, general/sales/careers email addresses, phone, **WhatsApp number** (the WhatsApp buttons stay hidden until it is set).
- [ ] Street address, city, coordinates, and the **Google Maps embed address** (Google Maps → Share → Embed a map → copy the `src` address only).
- [ ] Opening hours and directions note.
- [ ] Social media links. Only the networks you fill in are shown.
- [ ] **Logo**: a transparent PNG or WebP (the site shows a text wordmark until then). Also a **default sharing image** (1200 × 630). Until one is uploaded, a plain branded card is generated.
- [ ] **Notification recipients**: who receives inquiries, messages, visit requests and applications.
- [ ] Review the default tagline and footer text (written from the brief).

## 4. Website content (Dashboard → Content library)

The default page titles and introductions in `supabase/migrations/…07_reference_data.sql` were written from the project brief. **Review each page's text** in Content library → Pages.

- [ ] **About**: story, mission, vision, innovation, values, team members (publish a photo only with the person's consent), milestones.
- [ ] **Manufacturing process**: each stage, with photos.
- [ ] **Products and categories**:
  - names, descriptions, material, care, specifications and photos with alt text
  - pricing: fixed, "from", or "price on request"
  - currency, unit, minimum order quantity and lead time
- [ ] **Business solutions**: wholesale, bulk orders, custom development, fabric supply and partnership descriptions.
- [ ] **Sustainability and impact**:
  - Only figures RE-BANATEX has verified, each with a source and an "as of" date.
  - Editors can draft them; **only an administrator can mark a figure verified**, and unverified figures can never be published (enforced in the database).
  - Certifications and recognitions follow the same rule.
- [ ] **Partners and testimonials**: testimonials need the "written consent confirmed" box ticked before they can be published.
- [ ] **Gallery**, **news posts**, **FAQ** and **job openings**.
- [ ] **Navigation menus** (Content library → Navigation): check the header and footer links.

## 5. Decisions

| Decision | Current setting | Where to change |
| --- | --- | --- |
| Privacy policy | A general default describing exactly what the forms collect. **Needs legal review**, including the data-retention period, which is not specified. | Dashboard → Pages → Privacy policy |
| Retention of applications and messages | Kept until deleted. Applications can be deleted (with their documents) from the dashboard, e.g. on request | Policy decision; automatic deletion can be added **(developer)** |
| Minimum notice for factory visits | 2 days; groups of 1–200 visitors | `src/lib/validation/public-forms.ts` **(developer)** |
| Form rate limits | Per visitor: 5 messages or inquiries per 10 minutes, 3 visit requests per 15 minutes, 5 applications per hour; 10 login attempts per 15 minutes | `src/lib/actions/public-forms.ts`, `src/lib/actions/auth.ts` **(developer)** |
| Languages | English only. French interface text is a complete **draft that needs review by a fluent speaker**. Kinyarwanda has not been translated. Page content in either language must be entered per item in the dashboard | `NEXT_PUBLIC_ENABLED_LOCALES` plus the `languages` table (see README → Languages) |
| Analytics | None installed (no tracking cookies, so no cookie banner is required) | If wanted, choose a privacy-friendly tool **(developer)** |

## 6. Before going live: checklist

- [ ] Production database has migrations only, no sample data.
- [ ] All placeholder and sample text reviewed or replaced; products, team and impact figures entered and verified.
- [ ] Logo, photos and alt texts uploaded.
- [ ] Email configured, then one test submission sent through each form (contact, product inquiry, quotation, business inquiry, visit request, job application) and receipt confirmed.
- [ ] Staff invited with the least role they need (editor, HR or admin); only one or two super administrators.
- [ ] Domain live with HTTPS; `NEXT_PUBLIC_SITE_URL` matches it exactly.
- [ ] Sitemap submitted in Google Search Console (`https://www.rebanatex.rw/sitemap.xml`).
