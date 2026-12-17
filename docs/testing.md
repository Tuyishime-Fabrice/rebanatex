# Testing

## Suites

| Command | What it covers | Needs |
| --- | --- | --- |
| `npm run lint` | ESLint with the Next.js rules, zero warnings | — |
| `npm run typecheck` | TypeScript strict mode | — |
| `npm test` | **Unit tests** (`tests/unit`):<br>• form validation: phone formats, Kigali visit dates, quotation items, CV rules<br>• CMS field coercion and publishing rules<br>• safe rich-text rendering<br>• SEO helpers<br>• role permissions and dictionary fallback | — |
| `npm run i18n:check` | Translation coverage and placeholder consistency per language | — |
| `npm run test:db` | **Row-level security and storage policies** (`tests/db/rls.test.ts`), run as anonymous visitors, a user without a role, editor, HR, admin and super admin | Local Supabase (`npm run db:start`) |
| `npm run test:e2e` | **Playwright** (`tests/e2e`), desktop Chrome plus Pixel 7:<br>• every public page: status, single h1, lang, canonical URL, OG image<br>• 404 handling and mobile navigation<br>• search, product detail and JSON-LD; sitemap and robots<br>• every public form, including spam rejection and the private CV upload<br>• dashboard role gating, inquiry workflow, settings validation, document access<br>• axe WCAG 2.2 AA audits of 14 public and 5 dashboard pages | Local Supabase with seed data (`npm run db:reset`); the dev server is started automatically |
| `npm run build` | Production build (also succeeds with no Supabase configuration) | — |

The e2e setup creates one throwaway staff account per role plus a fixture inquiry and application (with a CV in the private bucket), and removes them afterwards. It also clears the local rate-limit counters at the start of a run.

CI (`.github/workflows/ci.yml`) runs every suite on pushes to `main` and on pull requests. The database and e2e job starts a local Supabase stack inside the runner.

## Latest results

Run on 17 December 2026, after the Figma redesign, against a local database reset to the seed (`supabase db reset`), Node 22, Playwright 1.63 (Chromium):

| Check | Result |
| --- | --- |
| Lint | ✅ no errors, no warnings |
| Typecheck | ✅ |
| Unit tests | ✅ 54 / 54 |
| Translation check | ✅ fr 389/389 keys (draft, needs review); rw 0/389 (falls back to English, disabled) |
| Database security tests | ✅ 36 / 36 (now includes the newsletter table) |
| End-to-end + accessibility | ✅ 81 / 81, desktop and mobile; axe WCAG 2.2 AA on 15 public and 5 dashboard pages |
| Production build | ✅ no warnings; public pages are prerendered shells with streamed data |
| Production smoke test (`next start`) | ✅ public pages 200, unknown URL 404, admin `no-store` and `noindex`, security headers present |

The CI workflow itself has not run yet: it starts when this branch is merged or a pull request is opened. It uses the same commands as above.

## Issues found while implementing the Figma design and fixed

- **Duplicate list entries counted against the limit.** Product highlights and tags counted duplicates before removing them, so a valid list could be rejected.
- **Ambiguous accessible names.** The newsletter field and the forms' "Email address" field shared a name, and so did the header search link and the shop search box. They now have distinct names.
- **Decorative lettering failed contrast checks.** The footer wordmark and the faded phase numbers now render as SVG, the way the design intends. WCAG exempts logotypes and pure decoration from contrast rules.

## Issues found by testing and fixed

These came up while running the suites; each is fixed and covered by a test.

- **Credentials could leak into URLs.** A form submitted before JavaScript loaded would fall back to a native GET request, putting the email and password (or a visitor's details) into the URL. All forms now use `method="post"`, and submit buttons stay disabled until the page is interactive.
- **Settings could not be saved.** Saving site settings used an upsert, which RLS correctly refused because there is no insert policy. It now updates the single settings row.
- **Activity log visibility was too wide.** Every staff member could read every entry, which revealed recruitment and inquiry activity across roles. Non-administrators now see only their own entries.
- **Unknown URLs showed Next's bare 404 page** instead of the branded, translated one.
- **Two dashboard settings were saved but never displayed:** the tagline, and the logo and default sharing image. They now appear on the site.
- **Accessibility:**
  - Low-contrast step numbers on the home page.
  - The dashboard logo link's accessible name didn't match its visible text.
  - The follow-up form was cramped in the narrow sidebar column.

## Known limitations

- **Unknown product, news and job URLs** return HTTP 200 with `noindex` rather than 404. The page data streams after the response headers are sent, so the status can't change. Search engines don't index them, and visitors see the not-found page.
- **Unmatched paths** (e.g. `/nope`) in production are served as Next's error shell, which renders the branded 404 page once JavaScript runs. The status code is a correct 404.
- **Email delivery is untested** because no Resend key is available. Without one, the app logs that it skipped each email and continues; submissions are still saved. Once a key is set, send one test of each form to check the staff notification and the visitor confirmation.
- **No load or performance testing** was done beyond the build output and response timings.
