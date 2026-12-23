# RE-BANATEX website

Public website and dashboard for RE-BANATEX, a Rwandan company making sustainable textiles from banana fibre.

- **Public site**: home, about & team, manufacturing process, materials, product catalogue with search, category filters and a shopping bag whose "Check out" sends an order request to the team (no online payment), business solutions, sustainability and impact, gallery, news, careers with applications, contact, factory-visit requests, FAQ and privacy pages.
- **Website content in code** (`src/content/`, photos in `public/images/`): page text, menus, company details, process, values, team, partners, testimonials, services and FAQs. The site renders in full even without a database; changes are made in code and redeployed.
- **Dashboard** (`/admin`, data in Supabase): products and categories, news, gallery, media, cart orders and inquiries, contact messages, factory visits, newsletter sign-ups, job openings and applications, staff accounts and roles, and an activity log.
- **No checkout or payments.** Products are priced, "from" priced or "price on request", and every product leads to an inquiry or quotation request.

> **Before launch, read [docs/handover.md](docs/handover.md).** It lists the content, credentials and decisions only RE-BANATEX can provide (the website still contains development sample data until then).

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Partial Prerendering), React 19, TypeScript (strict) |
| Design | Figma "RE-BANATEX — Website Redesign": tokens in `src/app/globals.css`, fonts in `src/app/fonts.ts`, shared sections in `src/components/public/design-sections.tsx` |
| Styling | Tailwind CSS 4, Lucide icons, Motion |
| Data | Supabase: Postgres with row-level security on every table, Auth, Storage |
| Forms | React Hook Form + Zod; the same schemas validate in the browser and in Server Actions |
| i18n | next-intl, English default; French (draft) and Kinyarwanda wired in, off by default |
| Email | Resend (optional; without it, submissions are still stored and visible in the dashboard) |
| Tests | Vitest (unit, database security), Playwright (end-to-end) |
| Hosting | Vercel |

## Getting started (local development)

Requirements: Node.js 22.12+, Docker (for the local Supabase stack).

```bash
npm install
```

```bash
npm run db:start
```

`db:start` prints the local API URL, anon key and service-role key. Copy `.env.example` to `.env.local` and fill in those three values, plus any random string of 32+ characters for `IP_HASH_SALT`.

```bash
cp .env.example .env.local
```

Apply the migrations and load the sample data:

```bash
npm run db:reset
```

Create your first dashboard account. It prints a one-time temporary password:

```bash
npm run admin:create -- --email you@example.com --name "Your Name"
```

Start the site:

```bash
npm run dev
```

The site runs at http://localhost:3000 and the dashboard at http://localhost:3000/admin. Supabase Studio is at http://127.0.0.1:54323 and the local mail catcher at http://127.0.0.1:54324.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js development server, production build, production server |
| `npm run lint` | ESLint (zero warnings allowed) |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Unit tests (Vitest) |
| `npm run test:db` | Row-level security and storage policy tests against the **local** Supabase stack |
| `npm run test:e2e` | Playwright end-to-end tests (desktop + mobile); needs the local stack with seed data |
| `npm run check` | lint + typecheck + unit tests + translation check |
| `npm run i18n:check` | Translation coverage per language (`-- --list` shows missing keys) |
| `npm run db:start` / `db:stop` / `db:reset` | Local Supabase stack; `db:reset` re-applies migrations and the development seed |
| `npm run db:push` | Apply migrations to the linked hosted project (`supabase link` first) |
| `npm run db:types` | Regenerate `src/lib/supabase/database.types.ts` after a schema change |
| `npm run admin:create` | Create or promote a staff account (uses the service-role key; run from a trusted machine) |
| `npm run content:import-catalogue` | Add the products in `scripts/catalogue.json` (with photos from `scripts/catalogue/`) to the database. Existing products are never changed. Run against production only after approval: `npm run content:import-catalogue -- --env .env.production.local --dry-run`, then without `--dry-run` |

## Project structure

```
src/
  app/
    [locale]/          Public site (one root layout per language; English has no URL prefix)
    admin/             Dashboard (separate root layout, English only, never indexed)
      (dashboard)/     Signed-in pages, each gated by role on the server
      files/[fileId]   Short-lived links to private application documents
    api/og/[locale]    Default social-sharing image
    sitemap.ts, robots.ts
  components/          ui/ (primitives), layout/, public/, forms/, admin/
  lib/
    actions/           Server Actions: public forms, auth, admin/*
    admin/             CMS collection config, field validation, guards
    auth/              Roles → capabilities, staff session
    content/           Cached, tagged read functions for public content
    services/          Email, spam protection, rate limiting, request metadata
    supabase/          Server, browser, public and service-role clients; generated types
    validation/        Zod schemas shared by browser and server
  messages/            en.json, fr.json (draft), rw.json (empty, falls back to English)
supabase/
  migrations/          Schema, RLS, storage, reference data (run in every environment)
  seed.sql             Development sample data only — never run in production
tests/                 unit/, db/, e2e/
docs/                  database.md, testing.md, handover.md
```

## How it works

### Security model

- **Row-level security on every table.** Anonymous visitors can read only published content. They have no direct access to inquiries, messages, visits, applications, profiles or the activity log.
- **Public forms submit through Server Actions.** Each action validates with Zod, checks a honeypot and a minimum fill time, rate-limits per hashed IP (a counter stored in Postgres), and only then writes with the service-role client. The visitor never receives a database credential that can read submissions. Success is shown only after the database write succeeds.
- **Application documents** go to a private bucket.
  - The server first validates the file list and issues signed, single-use upload URLs, so large CVs never pass through the serverless function.
  - It then re-checks each uploaded object's type and size before saving the application.
  - Recruiters open a document through `/admin/files/<id>`. That route checks their role and redirects to a signed link valid for 60 seconds, and every access is recorded in the activity log.
- **The dashboard is protected on the server.**
  - `proxy.ts` refreshes the session and sends signed-out users to the login page.
  - Every page calls `requireStaff(capability)`, and every Server Action calls `authorize(capability)` before doing anything.
  - Database queries run with the staff member's own session, so RLS applies a second time.
  - Hiding a button is never the protection.
- **Roles**:
  - `super_admin`: everything, including staff and roles.
  - `admin`: content, requests, recruitment, verification and settings.
  - `editor`: website content.
  - `hr`: job openings and applications.

  Capabilities are defined in `src/lib/auth/permissions.ts` and mirror the SQL helper functions used by the policies.
- **Verified claims only.** Impact figures, milestones and partners are kept in `src/content/company.ts`; add only items RE-BANATEX has verified.
- **Accounts.** Public sign-up is disabled. Staff join by invitation (Dashboard → Staff & roles) or through `npm run admin:create`. Deactivating an account removes access on the next request.
- **Secrets.** The service-role key, Resend key and salt are read only in `server-only` modules. `.env*` files are git-ignored except `.env.example`.

### Content and caching

Website content comes from `src/content/` through the loaders in `src/lib/content/site.ts` and `company.ts`, so it changes with a deployment. Database content (products, news, gallery, jobs) is read through `'use cache'` functions tagged per content type (`src/lib/content/tags.ts`). Dashboard saves call `updateTag(...)`, so visitors see changes immediately without rebuilding. Product, post and job pages render their data inside Suspense and stream.

The dashboard's content manager (products, categories, news, gallery, jobs) is driven by one configuration file, `src/lib/admin/collections.ts`. Each collection declares its table, translation table, fields, list columns and required role. Adding a field to an existing section means adding a column in a migration, regenerating the types and adding one entry to that file.

### Languages

- English is the default and has no URL prefix. French is at `/fr/…` and Kinyarwanda at `/rw/…`.
- To enable a language:
  1. Have its interface dictionary reviewed (`src/messages/<code>.json`).
  2. Translate products, news, gallery and jobs in the dashboard (each form has a tab per language). Website content in `src/content` is English only; per-language versions would need adding there.
  3. Add the code to `NEXT_PUBLIC_ENABLED_LOCALES`.
  4. Mark it enabled in the `languages` table.
- Missing interface keys fall back to English; `npm run i18n:check` reports coverage.
- To add a new language:
  1. Add its code to `allLocales` and `localeLabels` in `src/i18n/config.ts`.
  2. Add a loader in `src/i18n/messages.ts`.
  3. Create `src/messages/<code>.json`.
  4. Insert a row into `languages`.

### Email

When `RESEND_API_KEY` and `EMAIL_FROM` are set, the site sends these emails:
- Staff get a notification for each submission, sent to the comma-separated addresses in `NOTIFICATION_EMAIL`.
- Visitors get a confirmation with their reference number.
- Visit approvals and reschedules can be emailed to the visitor.
- Staff invitations and password resets.

Without these settings nothing is emailed, but every submission is still saved and visible in the dashboard. Invitations then show a one-time link for the inviter to pass on.

## Deploying to Vercel

1. **Create a Supabase project** (region close to Rwanda, e.g. Frankfurt). The easiest way is Vercel → your project → Storage → Create Database → Supabase, which also adds `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` to Vercel. Keep the database password.
2. **Set up the database from GitHub** (no command line needed). In GitHub → Settings → Secrets and variables → Actions, add the repository secrets `SUPABASE_ACCESS_TOKEN` (supabase.com → Account → Access tokens), `SUPABASE_PROJECT_REF` (Project Settings → General → Project ID), `SUPABASE_DB_PASSWORD`, and for the first administrator `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters; change it after the first sign-in). Then open Actions → **Production database** → Run workflow, with "Create the first dashboard administrator" ticked. The workflow:
   - applies the migrations (never the development seed),
   - disables public sign-up and sets the sign-in redirect to the site (`SITE_URL` repository variable, default `https://rebanatex.rw`),
   - creates the administrator.

   Afterwards it runs by itself whenever a push to `main` adds a migration. The repository is public, so its logs are public: the workflow masks secrets and prints none. (From a terminal instead: `npx supabase link --project-ref <ref>`, `npm run db:push`, then `npm run admin:create`.)
3. **In Vercel**, check the three Supabase variables above, and add `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ENABLED_LOCALES=en`, `IP_HASH_SALT` (32+ random characters), `NOTIFICATION_EMAIL` and, for email, `RESEND_API_KEY` and `EMAIL_FROM` (see `.env.example`). Redeploy.
4. **Sign in** at `/admin` with the administrator account, change its password (Profile), and add the products.
5. **Point the domain to Vercel** and update `SITE_URL`/`NEXT_PUBLIC_SITE_URL`; see [docs/handover.md](docs/handover.md).

Preview deployments are automatically excluded from search engines (`robots.txt` disallows everything when `VERCEL_ENV` is not `production`).

## Further documentation

- [docs/database.md](docs/database.md): schema, policies, storage and conventions
- [docs/testing.md](docs/testing.md): how to run the test suites, and the latest results
- [docs/handover.md](docs/handover.md): what RE-BANATEX needs to provide or decide before launch
