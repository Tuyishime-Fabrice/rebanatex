# Database architecture

Supabase Postgres, managed entirely through SQL migrations in `supabase/migrations/`. TypeScript types are generated from the schema (`npm run db:types` → `src/lib/supabase/database.types.ts`).

## Migrations

| File | Contents |
| --- | --- |
| `…01_foundation.sql` | Languages, profiles (created by a trigger on `auth.users`), roles and the role helpers, activity log, reference-number generator, `updated_at` trigger |
| `…02_content.sql` | Site settings, pages and sections, navigation, team, values, milestones, process steps, impact figures, business services, FAQs, testimonials, partners, gallery, news posts, media library |
| `…03_products.sql` | Categories, products, images, specifications, and the `list_products` search function |
| `…04_operations.sql` | Inquiries (with items, notes, follow-ups), contact messages, factory-visit requests, job openings, applications and their files, rate limits, `dashboard_summary` |
| `…05_rls.sql` | Row-level security policies for every table and column-level grants |
| `…06_storage.sql` | Storage buckets with size/type limits and their policies |
| `…07_reference_data.sql` | Data every environment needs: languages, the settings row, page records with default copy (to be reviewed), navigation |
| `…08_verification_guard.sql` | Only administrators can verify impact figures, milestones and partner certifications; editing a verified figure resets verification |
| `…09_activity_visibility.sql` | Administrators see the whole activity log; other staff see only their own entries |

`supabase/seed.sql` holds **development sample data only**. It runs on `supabase db reset` and must never be applied to production.

## Conventions

- **Primary keys**: `uuid default gen_random_uuid()`. Lookup tables are keyed by code (`languages.code`).
- **Timestamps**: `created_at`/`updated_at timestamptz` with a shared `set_updated_at` trigger.
- **Translations**: every translatable entity has a `<entity>_translations` table keyed by `(<entity>_id, locale)`, with `locale` referencing `languages(code)`. The base table holds language-neutral data (slug, status, sort order, images, numbers). Reads fall back to the default language when a translation is missing.
- **Publishing**: content uses `status publication_status` (`draft`, `published`, `archived`) or `is_published boolean`. A `stamp_published_at` trigger sets `published_at` the first time content is published.
- **Constraints over trust**: these checks live in the database, not only in forms:
  - lengths, email and phone formats, and slug format
  - `https://`-only URLs
  - prices required unless the product is priced on request
  - only one primary image per product
  - visitor counts and visit dates
  - consent recorded on every submission
- **Indexes** cover every foreign key, every list filter (status + date) and product search (trigram on names).
- **Reference numbers**: `RBX-YYYY-NNNNN` for inquiries, `TOUR-YYYY-NNNNN` for visits, `APP-YYYY-NNNNN` for applications. These come from `next_reference()` and per-type sequences.

## Main tables

### Content (public when published)

| Table | Purpose |
| --- | --- |
| `site_settings` (+ translations) | Single row (`id = true`): company and contact details, WhatsApp, address, map, social links, logo, default sharing image, notification recipients (hidden from visitors) |
| `pages` (+ translations), `page_sections` (+ translations) | Hero, SEO text and ordered sections for each public route |
| `navigation_items` (+ translations) | Header and footer menus |
| `product_categories`, `products`, `product_images`, `product_specifications` (+ translations) | Catalogue. Products carry SKU, price type, price/currency/unit, availability, minimum order, lead time, material, care and SEO fields |
| `process_steps`, `company_values`, `milestones`, `team_members`, `business_services`, `faqs`, `testimonials`, `partners`, `gallery_items`, `posts` (+ translations) | Each public section, with sort order and publish flags |
| `impact_metrics` (+ translations) | Value, unit, as-of date, source; `is_verified`, `verified_by` and `verified_at` |
| `media_assets` | Every uploaded image: bucket, path, type, size, dimensions, alt text, uploader |
| `job_openings` (+ translations) | Department, location, employment type, positions, deadline, status |

### Operations (staff only)

| Table | Purpose |
| --- | --- |
| `inquiries` | Product, quotation, wholesale, bulk, custom-development, fabric-supply, partnership and general inquiries. Status: `new → contacted → in_progress → quoted → completed / closed`, assignee, contact timestamps, hashed IP |
| `inquiry_items` | Products and quantities in a quotation request (product name captured at submission time) |
| `inquiry_notes`, `inquiry_follow_ups` | Internal notes; follow-up actions with due dates and completion |
| `contact_messages` | General messages: `new / read / replied / archived`, internal notes |
| `tour_requests` | Factory-visit requests: preferred and alternative date and time, visitor count and type, purpose. Status: `pending → approved / rescheduled / declined / completed / cancelled`. A confirmed start time is required to approve. **Never auto-confirmed** |
| `job_applications`, `job_application_files` | Applications (one per email per opening), status from `received` to `hired / rejected / withdrawn`, reviewer notes; documents stored in the private bucket |
| `rate_limits` | Fixed-window counters keyed by form and hashed IP; only the server can call `consume_rate_limit` |

### Access

| Table | Purpose |
| --- | --- |
| `profiles` | One per auth user: email, name, `is_active`. Users may change only their own name; activation is super-admin only (trigger-enforced) |
| `user_roles` | `(user_id, role)` with `app_role` = `super_admin`, `admin`, `editor`, `hr`. Only super admins can grant or revoke, and the last super admin cannot be removed |
| `activity_log` | Who changed what and when, written by the dashboard; staff can only append entries in their own name |

## Row-level security

RLS is enabled on **every** table. The policies are built on small `security definer` helpers that check the current user is active:

| Helper | True for |
| --- | --- |
| `has_role(roles[])` | Active users holding any of the roles (super admins always) |
| `is_staff()` | Any active user with a role |
| `can_manage_content()` | super_admin, admin, editor |
| `can_manage_operations()` | super_admin, admin |
| `can_manage_recruitment()` | super_admin, admin, hr |
| `is_super_admin()` | super_admin |

What each audience can do:

| Audience | Access |
| --- | --- |
| **Anonymous** | `select` on published content, open job openings, and the public columns of `site_settings`. **No** access to submissions, profiles, roles, the activity log, the media library or rate limits. Cannot insert submissions directly; public forms go through Server Actions that validate, rate-limit and insert with the service role |
| **Editor** | Full write on content, products and media; cannot see requests or applications, cannot verify figures, cannot change settings or staff |
| **HR** | Job openings and applications (including the private documents) only |
| **Admin** | Everything except staff accounts and roles |
| **Super admin** | Everything |

The guarantees are exercised by `tests/db/rls.test.ts` (`npm run test:db`).

## Storage

| Bucket | Public | Max size | Types | Who writes |
| --- | --- | --- | --- | --- |
| `product-images` | yes | 10 MB | JPEG, PNG, WebP, AVIF | content managers |
| `gallery` | yes | 15 MB | JPEG, PNG, WebP, AVIF | content managers |
| `team` | yes | 5 MB | JPEG, PNG, WebP, AVIF | content managers |
| `media` | yes | 15 MB | JPEG, PNG, WebP, AVIF | content managers |
| `job-applications` | **no** | 10 MB | PDF, DOC, DOCX | only via server-issued signed upload URLs; readable by recruiters only |

Public buckets serve images directly from the Supabase CDN, so URLs are not listable or writable by visitors. Each stored path is recorded as `<bucket>/<path>` in the database. The media library refuses to delete an image while any content still uses it.

Application uploads work in four steps:
1. `prepareApplicationUpload` validates the job and the file list.
2. It returns signed upload URLs under `pending/<uploadId>/` plus an HMAC token.
3. The browser uploads directly to those URLs.
4. `submitApplication` verifies the token, re-reads each object's real type and size from storage, inserts the application, and moves the files to `applications/<applicationId>/`.

## Changing the schema

1. Add a new migration with `npx supabase migration new <name>`. Never edit a migration that has run in production.
2. Apply it locally with `npm run db:reset` (or `npx supabase migration up`).
3. Regenerate types with `npm run db:types`, then fix any type errors.
4. If the table is editable in the dashboard, update `src/lib/admin/collections.ts`.
5. Run `npm run test:db` and `npm run test:e2e`.
6. Deploy with `npm run db:push` before or with the code that needs it.
