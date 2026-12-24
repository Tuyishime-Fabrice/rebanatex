# Content needed from RE-BANATEX

Everything below is missing or unconfirmed. Until it is provided, the related block stays hidden on the website (or shows a neutral fallback), so nothing invented is published. Where to put each answer is given in brackets.

## Products (dashboard: Catalogue → Products, or `scripts/catalogue.json` before the first import)

Names, descriptions and photos were copied from www.rebanatex.rw on 23 December 2026. Prices were copied only where that site shows one consistent price.

| Product | Price on the site now | Needs confirming |
| --- | --- | --- |
| Laptop Bag | RWF 15,000 (as on rebanatex.rw) | Price; size (dimensions); care instructions; stock status |
| Carry Bag | **Price on request** | Price: rebanatex.rw shows RWF 8,000 on its product list but RWF 15,000 on the product page (a page titled "Bag Pack"). Which is right? Also size, care, stock |
| Backpack (was "Bag Pack") | **Price on request** | Price (the RWF 15,000 above may belong to it); size; materials beyond banana fibre (the photo shows a metal buckle); care; stock |
| Men's Shoe (was "Man's Shoe") | RWF 20,000 (the rebanatex.rw shoes page price) | Confirm the RWF 20,000 is for this shoe; sizes available; sole and lining materials; care; stock. The second photo shows lavender panels: is that another colour of the same shoe? |
| Biodegradable Fabric | RWF 7,000 per 1 m × 50 cm piece | Weight, width per roll, colours, minimum order, whether samples are available (see Materials below) |

Also:
- Stock status: products show no availability line until one is set (In stock, Limited or Out of stock). "Made to order" is not shown, because it is only the database default.
- Custom orders: rebanatex.rw says "Starting from RWF 15,000". Confirm before it is shown anywhere again.
- The Carry Bag photo from rebanatex.rw looks like a studio photo of a jute-style bag with groceries. Confirm it shows your product, or send a photo of the real bag.

## About: founder story (`src/content/pages.ts`, page `about`, section `founder`, field `body`)

The section shows Jonathan's name and photo; the text area is ready and hidden while empty. Questions to ask him:
1. When and how did you first notice banana stems being burned or thrown away?
2. What made you decide to turn them into textiles, and when did RE-BANATEX start?
3. What was the hardest part of the first year (the extractor, weaving, finding buyers)?
4. Who helped you get started (people, programmes, competitions)?
5. What are you most proud of so far?
6. What do you want RE-BANATEX to achieve in the next five years?
7. A short quote, in his own words, that we may publish on the home page (the home page quote section stays hidden until we have one).

## Team (`src/content/company.ts`, `teamMembers`)

- Full names for **Clement** and **Prosper** (only first names are known).
- A portrait of **Sidhart Bohra** in the same style as the others (head and shoulders, plain background). His previous photo showed two people hugging and was removed; his initials are shown until then.
- Optional: a short bio and LinkedIn link for each person (a bio makes the profile pop-up appear).
- Confirmation that each person agrees to their photo being published.

## Claims to confirm (do not strengthen until confirmed)

These statements are already on the site. Please confirm each one is accurate, or tell us how to word it:
- "No chemicals" / "without chemicals" (process: fibre drying).
- "100% biodegradable" (value strip, product impact text) and "fully biodegradable" (fabric).
- "Water-resistant coating" and "reinforced stitching" (Laptop Bag, copied from rebanatex.rw).
- "Minimal environmental impact" (process: hand weaving).
- "Breaks down naturally, leaving no footprint" (home page fabric badge) and "Made to return to the soil" (home page collection heading).

## Partner logos (`src/content/company.ts`, `partners`)

Written permission to show each logo on the website:
Inkomoko, UNDP, Ministry of ICT and Innovation, Humana People to People, Mazi Clothing, Mastercard Foundation, UniPod (University of Rwanda), SIMcubator, Ministry of Youth and Arts, LuxDev (Luxembourg Development Agency), Hanga PitchFest, Rwanda Polytechnic. Also, if wanted, each partner's website address.

## Contact (`src/content/settings.ts`)

- **WhatsApp**: does +250 795 451 751 (or another number) use WhatsApp? The WhatsApp buttons appear only once the number is confirmed.
- Street address and directions (only "Kigali, Rwanda" is shown now).
- Opening hours (hidden until provided).
- A Google Maps embed address for the map (Google Maps → Share → Embed a map → copy the `src` address only).
- Should a sales or careers email be shown separately from info@rebanatex.rw?

## Materials (`src/content/materials.ts`, `fabricSpecifications`)

Each line is hidden until filled: weight (g/m²), width, colours available, minimum order, and whether samples are available (and their cost).

## Sustainability (`src/content/company.ts`, `impactMetrics`)

Impact figures stay hidden until provided. For each figure: the number and unit, what it measures, the source, and the date (for example: tonnes of banana stems collected in 2026, number of farmers paid, number of artisans employed).

## FAQ (`src/content/company.ts`, `faqs`)

Eight questions are answered from facts already on the site. Please review them, and add answers for: payment methods, delivery outside Kigali and its cost, delivery times, returns, care of banana fibre products, and wholesale minimums.

## Terms, Returns and Delivery (drafts in `src/content/pages.ts`, not published)

Each draft marks what is missing with **To be confirmed**. To publish one, fill those items, have it reviewed, and set `published: true`; it then appears in the footer and sitemap. Missing: payment terms, returns policy, rules for faulty items, custom-order deposits and cancellations, delivery outside Kigali, delivery times, governing law.

## Home page

- A real quote from Jonathan for the quote section (hidden until provided). The previous quote was by Dr Carmen Hijosa of Ananas Anam and was removed.
