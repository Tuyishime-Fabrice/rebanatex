# Handover: what RE-BANATEX needs to provide or decide

The website and dashboard are built, tested and ready to deploy. They deliberately contain **no invented company facts**: no made-up statistics, team members, history, contact details, prices or testimonials. The items below need input from RE-BANATEX. Most are entered in the dashboard; nothing needs a developer unless marked **(developer)**.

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
| **Design photos and logo** | The design's 33 photos and the logo were optimised to WebP (about 177 MB → 7 MB) and placed on the local development site with `npm run content:import-design`. `scripts/design-assets.json` lists each image, identified by its SHA-1, and where it goes. | Run the same command against production once its database exists **(developer)**, using the exported design file: `npm run content:import-design -- --fig "RE-BANATEX — Website Redesign.fig" --env <production env file>`. Export the file from Figma with File → Save local copy. The script reads the photos from that file and checks each one against its SHA-1, so it does not depend on Figma links. It fills only empty image slots; add `--dry-run` first to preview. |
| **Heading typeface** | Cabinet Grotesk loads from the Fontshare API, which its licence (ITF Free Font License 2.0) allows. The font files are **not** committed: the licence forbids distributing them through a public repository, and this repository is public. | Mention Fontshare in the privacy policy: like any font CDN, it receives visitors' IP addresses. To avoid that, make the repository private and self-host the font as described in `src/app/fonts.ts` **(developer)**. |
| **Partner logos strip** | The 12 partners from the design's logo strip (Inkomoko, UNDP, Ministry of ICT and Innovation, Humana People to People, Mazi Clothing, Mastercard Foundation, UniPod, SIMcubator, Ministry of Youth and Arts, LuxDev, Hanga PitchFest, Rwanda Polytechnic) are added as **drafts**, and the import places their logos. Partner claims can only be published once verified. | An **administrator** opens Dashboard → Content library → Partners and, for each partner RE-BANATEX confirms, ticks **Verified** and **Published**; the strip on the home page and the partner list on About then appear. Add website links there if wanted. |
| **Content from www.rebanatex.rw** | Not reachable from the build environment, so nothing was migrated. | Allow access so it can be migrated, or enter it in the dashboard (sections 3–5). |

**Decisions made where the design and the brief differ (please confirm):**

| Design | Implemented | Why |
| --- | --- | --- |
| Shopping bag, "Add to bag", "Purchase Cart" pop-up with "View Cart" and **"Check out"** | Built with the design's wording. **"Check out" sends the bag to the team as an order request**; nothing is paid online. It arrives in Dashboard → Inquiries as a quotation inquiry with the products and quantities, and the visitor gets a reference number. The team confirms price, availability and delivery by email or phone. The cart page is at `/quote`. | The brief rules out online payments. |
| "[Price]", "Lorem ipsum" team bios, "[add policy]", "[lead time]", "+250 780 000 000" | Left out. Empty fields hide their element. | Placeholders must not be published. |
| Materials: "Office to office delivery", "Tile visualization", "Testing sample for free" | Not published. Add them as page sections with keys `offer-1`, `offer-2`… (Content library → Sections, page Materials). | The design repeats the mission text under these titles. They are commitments only RE-BANATEX can word. |
| Footer "Subscribe" | A working newsletter sign-up. Addresses appear in Dashboard → Newsletter with CSV export. | The brief forbids buttons that do nothing. Sending newsletters needs an email tool of your choice. |
| Founder story section (About) | Shows the founder portrait from the design and the name Jonathan Shauri Kalibatha. Add the story in Content library → Sections (page About, key `founder`). | The design's biography is placeholder text. |
| "Delivery policy" in the value strip and the product "Delivery & returns" panel | Uses Site settings → Delivery & returns: "Delivery for free in Kigali only from Monday to Friday." (confirmed by RE-BANATEX, 18 December 2026). Change it there if the policy changes. | The Contact frame only said "Delivery in Rwanda"; RE-BANATEX chose the Shop frame's wording. |
| Shop "Sort: Featured" | Follows the order set on each product (Sort order). "Featured" on a product only chooses what the home page shows. | Matches the design's shop order. |
| Footer "Contact" column | Shows the address, email and phone, plus a link to the Contact page. | The design's menu has no other route to the Contact page. |
| Language links "EN / FR" | Shows every enabled language. | French is drafted; Kinyarwanda can follow. |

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
- [ ] **Announcement bar** text and link (top of every page), and the **Delivery & returns** text.
- [ ] The design shows `info@rebanatex.com` and `+250 795 451 751`. Confirm these and enter them in Site settings; the site's domain is `rebanatex.rw`.
- [ ] **Logo**: a transparent PNG or WebP (the site shows a text wordmark until then). Also a **default sharing image** (1200 × 630). Until one is uploaded, a plain branded card is generated.
- [ ] **Notification recipients**: who receives inquiries, messages, visit requests and applications.
- [ ] Review the default tagline and footer text (written from the brief).

## 4. Website content (Dashboard → Content library)

The default page titles and introductions in `supabase/migrations/…07_reference_data.sql` were written from the project brief. **Review each page's text** in Content library → Pages.

- [ ] **About**: story, mission, vision, innovation, values, team members (publish a photo only with the person's consent), milestones.
- [ ] **Manufacturing process**: each stage, with photos.
- [ ] **Products and categories**: the design's catalogue (Laptop Bag, Carry Bag, Backpack, Eco-Friendly Shoes, Slides & Sandals, Biodegradable Fabric, Custom Orders, with categories Bags, Footwear, Fabric and Custom) is loaded as development sample data only. Enter the real catalogue, including **highlights** and **tags** for each product:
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
| Privacy policy | A general default describing exactly what the forms collect. **Needs legal review**, including the data-retention period (not specified), newsletter sign-ups, and that headings load a font from Fontshare (Indian Type Foundry), which receives visitors' IP addresses. | Dashboard → Pages → Privacy policy |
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
