# Handover: what RE-BANATEX needs to provide or decide

The website and dashboard are built, tested and ready to deploy. They deliberately contain **no invented company facts**: no made-up statistics, history or prices. The items below need input from RE-BANATEX.

**Where content lives:**
- **In the code** (changed by a developer, then redeployed; the site shows it even without a database): page text and photos, menus, company and contact details, announcement bar, delivery note, process steps, values, team, partners, testimonials, business services, FAQs, milestones and impact figures. Text is in `src/content/` (`settings.ts`, `pages.ts`, `company.ts`) and photos in `public/images/`.
- **In Supabase** (managed by staff in the dashboard at `/admin`): products, categories and product photos, cart orders and inquiries, contact messages, factory visits, newsletter sign-ups, news, gallery, job openings and applications, staff accounts.

## 1. Figma design and the current website

The site follows the Figma file **"RE-BANATEX — Website Redesign (Copy)"** (the copy that was shared; the original file was never accessible to the account used for the build).

**Implemented from the design:**
- Design system: colours, type scale, radii, pill buttons, eyebrows, header with announcement bar, footer.
- Pages: Home, Shop, Product, About & Team (with profile pop-ups), Our Process, Materials and Contact.
- Copy: the design's real text is used as default content. Placeholders were not carried over.

**Built to match but not in the file:** Business, Sustainability, Gallery, Careers, News, FAQ, Visit and Quote pages follow the same design language.

**Still to do:**

| Item | Status | What is needed |
| --- | --- | --- |
| **Design photos and logo** | The logo and every design photo outside the shop (pages, team, partners, founder) ship with the site in `public/images/`. The product photos are in the database and are placed with `npm run content:import-design`; `scripts/design-assets.json` lists each one by SHA-1. | After the production database exists **(developer)**: `npm run content:import-design -- --fig "RE-BANATEX — Website Redesign.fig" --env <production env file>`. It attaches photos only to products with the design's slugs (laptop-bag, carry-bag, …); add `--dry-run` first to preview. |
| **Heading typeface** | Cabinet Grotesk loads from the Fontshare API, which its licence (ITF Free Font License 2.0) allows. The font files are **not** committed: the licence forbids distributing them through a public repository, and this repository is public. | Mention Fontshare in the privacy policy: like any font CDN, it receives visitors' IP addresses. To avoid that, make the repository private and self-host the font as described in `src/app/fonts.ts` **(developer)**. |
| **Partner logos strip** | The 12 partners from the design's logo strip (Inkomoko, UNDP, Ministry of ICT and Innovation, Humana People to People, Mazi Clothing, Mastercard Foundation, UniPod, SIMcubator, Ministry of Youth and Arts, LuxDev, Hanga PitchFest, Rwanda Polytechnic) were confirmed as verified by RE-BANATEX on 18 December 2026 and are shown with their logos. | Website links or new partners: `partners` in `src/content/company.ts` **(developer)**. Add only partners RE-BANATEX has confirmed. |
| **Content from www.rebanatex.rw** | Not reachable from the build environment, so nothing was migrated. | Allow access so it can be migrated, or enter it in the dashboard (sections 3–5). |

**Decisions made where the design and the brief differ (please confirm):**

| Design | Implemented | Why |
| --- | --- | --- |
| Shopping bag, "Add to bag", "Purchase Cart" pop-up with "View Cart" and **"Check out"** | Built with the design's wording. **"Check out" sends the bag to the team as an order request**; nothing is paid online. It arrives in Dashboard → Inquiries as a quotation inquiry with the products and quantities, and the visitor gets a reference number. The team confirms price, availability and delivery by email or phone. The cart page is at `/quote`. | The brief rules out online payments. |
| "[Price]", "Lorem ipsum" team bios, "[add policy]", "[lead time]", "+250 780 000 000" | Left out. Empty fields hide their element. | Placeholders must not be published. |
| Materials: "Office to office delivery", "Tile visualization", "Testing sample for free" | Not published. Add them as sections with keys `offer-1`, `offer-2`… on the `materials` page in `src/content/pages.ts` **(developer)**. | The design repeats the mission text under these titles. They are commitments only RE-BANATEX can word. |
| Footer "Subscribe" | A working newsletter sign-up. Addresses appear in Dashboard → Newsletter with CSV export. | The brief forbids buttons that do nothing. Sending newsletters needs an email tool of your choice. |
| Founder story section (About) | Shows the founder portrait from the design and the name Jonathan Shauri Kalibatha. Add the story as the `body` of the `founder` section of the `about` page in `src/content/pages.ts` **(developer)**. | The design's biography is placeholder text. |
| "Delivery policy" in the value strip and the product "Delivery & returns" panel | "Delivery for free in Kigali only from Monday to Friday." (confirmed by RE-BANATEX, 18 December 2026). It is `deliveryNote` in `src/content/settings.ts`. | The Contact frame only said "Delivery in Rwanda"; RE-BANATEX chose the Shop frame's wording. |
| Shop "Sort: Featured" | Follows the order set on each product (Sort order). "Featured" on a product only chooses what the home page shows. | Matches the design's shop order. |
| Footer "Contact" column | Shows the address, email and phone, plus a link to the Contact page. | The design's menu has no other route to the Contact page. |
| Language links "EN / FR" | Shows every enabled language. | French is drafted; Kinyarwanda can follow. |

## 2. Accounts and credentials (developer / IT)

- [ ] **Supabase project** (production), then the **Production database** GitHub workflow with its repository secrets: it applies the migrations, disables public sign-up and creates the first administrator (README → Deploying). **Never run `seed.sql` in production.**
- [ ] **Vercel project**, with the environment variables from `.env.example` and the domain `www.rebanatex.rw` pointed to it.
- [ ] **Resend account** with a verified sending domain (e.g. `rebanatex.rw`). Set `RESEND_API_KEY` and `EMAIL_FROM` (e.g. `RE-BANATEX <no-reply@rebanatex.rw>`). Without them, nothing is emailed: no staff notifications, visitor confirmations, invitations or password resets. Submissions are still saved and visible in the dashboard.
- [ ] **`IP_HASH_SALT`**: a random 32+ character secret.
- [ ] **First super administrator**: created by the workflow above (or `npm run admin:create`). Invite everyone else from Dashboard → Staff & roles.

## 3. Company information (`src/content/settings.ts`, developer)

- [ ] Confirm `info@rebanatex.com` and `+250 795 451 751` (shown in the design). Add the legal name, sales and careers email addresses and the **WhatsApp number** (WhatsApp buttons stay hidden until it is set).
- [ ] Street address, coordinates and the **Google Maps embed address** (Google Maps → Share → Embed a map → copy the `src` address only).
- [ ] Opening hours, directions note and **social media links**. Only the networks filled in are shown.
- [ ] A **default sharing image** (1200 × 630) in `public/images/`; until then a plain branded card is generated.
- [ ] **Notification recipients**: set `NOTIFICATION_EMAIL` in Vercel to the comma-separated addresses that should receive orders, inquiries, messages, visit requests and applications.
- [ ] Review the default tagline and footer text (written from the brief).

## 4. Website content

**In the code (`src/content/`, developer):** the text and photos are those of the design. Review each page in `pages.ts`, and in `company.ts`:
- [ ] **About**: story, mission, vision and values; team members (publish a photo only with the person's consent); milestones (none yet, add only verified facts).
- [ ] **Founder quote** on the home page: confirm Jonathan Shauri Kalibatha agrees to it being published.
- [ ] **Business solutions**: wholesale, bulk orders, custom development, fabric supply and partnership descriptions.
- [ ] **Sustainability and impact**: none are published yet. Add only figures RE-BANATEX has verified, each with a source and an "as of" date.
- [ ] **FAQ**: none yet (the sample answers were not carried over). Questions for the FAQ, Business and Visit pages go in `faqs`.

**In the dashboard (staff):**
- [ ] **Products and categories**: the design's catalogue (Laptop Bag, Carry Bag, Backpack, Eco-Friendly Shoes, Slides & Sandals, Biodegradable Fabric, Custom Orders, with categories Bags, Footwear, Fabric and Custom) exists only as development sample data. Enter the real catalogue with the same category slugs (`bags`, `footwear`, `fabric`, `custom`, used by the footer links and the shop's custom-order section), including **highlights** and **tags**:
  - names, descriptions, material, care, specifications and photos with alt text
  - pricing: fixed, "from", or "price on request"
  - currency, unit, minimum order quantity and lead time
- [ ] **Gallery**, **news posts** and **job openings** (News & gallery, Job openings).

## 5. Decisions

| Decision | Current setting | Where to change |
| --- | --- | --- |
| Privacy policy | A general default describing exactly what the forms collect. **Needs legal review**, including the data-retention period (not specified), newsletter sign-ups, and that headings load a font from Fontshare (Indian Type Foundry), which receives visitors' IP addresses. | `privacy` in `src/content/pages.ts` **(developer)** |
| Retention of applications and messages | Kept until deleted. Applications can be deleted (with their documents) from the dashboard, e.g. on request | Policy decision; automatic deletion can be added **(developer)** |
| Minimum notice for factory visits | 2 days; groups of 1–200 visitors | `src/lib/validation/public-forms.ts` **(developer)** |
| Form rate limits | Per visitor: 5 messages or inquiries per 10 minutes, 3 visit requests per 15 minutes, 5 applications per hour; 10 login attempts per 15 minutes | `src/lib/actions/public-forms.ts`, `src/lib/actions/auth.ts` **(developer)** |
| Languages | English only. French interface text is a complete **draft that needs review by a fluent speaker**. Kinyarwanda has not been translated. Page content is English only; translations of `src/content` and of products (dashboard) are needed per language | `NEXT_PUBLIC_ENABLED_LOCALES` plus the `languages` table (see README → Languages) |
| Analytics | None installed (no tracking cookies, so no cookie banner is required) | If wanted, choose a privacy-friendly tool **(developer)** |

## 6. Before going live: checklist

- [ ] Production database has migrations only, no sample data.
- [ ] Page text in `src/content` reviewed; real products entered in the dashboard and the sample catalogue never loaded in production.
- [ ] Product photos and alt texts uploaded.
- [ ] Email configured, then one test submission sent through each form (contact, product inquiry, quotation, business inquiry, visit request, job application) and receipt confirmed.
- [ ] Staff invited with the least role they need (editor, HR or admin); only one or two super administrators.
- [ ] Domain live with HTTPS; `NEXT_PUBLIC_SITE_URL` matches it exactly.
- [ ] Sitemap submitted in Google Search Console (`https://www.rebanatex.rw/sitemap.xml`).
