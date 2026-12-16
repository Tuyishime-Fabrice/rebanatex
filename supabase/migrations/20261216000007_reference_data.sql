-- =============================================================================
-- RE-BANATEX — Reference data required in every environment
-- Structural records only. Company facts (contacts, statistics, team, history)
-- are intentionally NOT invented here: they are entered by RE-BANATEX staff in
-- the dashboard. Default copy below is derived from the project brief and
-- should be reviewed by RE-BANATEX before launch.
-- =============================================================================

insert into public.languages (code, name, native_name, is_default, is_enabled, sort_order) values
  ('en', 'English', 'English', true, true, 1),
  ('fr', 'French', 'Français', false, false, 2),
  ('rw', 'Kinyarwanda', 'Ikinyarwanda', false, false, 3)
on conflict (code) do nothing;

insert into public.site_settings (id, company_name, country)
values (true, 'RE-BANATEX', 'Rwanda')
on conflict (id) do nothing;

insert into public.site_settings_translations (settings_id, locale, tagline, footer_about)
values (true, 'en',
  'Sustainable textiles from banana fibre, made in Rwanda.',
  'RE-BANATEX transforms banana stems — an agricultural by-product — into natural fibre, fabrics and finished textile products, crafted in Rwanda.')
on conflict do nothing;

-- Pages ------------------------------------------------------------------------
with page_seed (key, title, eyebrow, subtitle, meta_description) as (
  values
    ('home', 'Banana fibre textiles, made in Rwanda', 'Sustainable textile manufacturing',
      'RE-BANATEX turns banana stems left after harvest into natural fibre, fabrics and finished products — for customers, designers and businesses who want materials with a smaller footprint.',
      'RE-BANATEX produces sustainable textiles and products from banana fibre in Rwanda. Explore our products, process and business solutions.'),
    ('about', 'About RE-BANATEX', 'Our story',
      'A Rwandan textile company built around one idea: banana stems are a resource, not waste.',
      'Learn about RE-BANATEX: our story, mission, values and the people behind banana fibre textiles made in Rwanda.'),
    ('process', 'From banana stem to finished textile', 'Manufacturing process',
      'Follow each stage of how we source, extract, process and craft banana fibre into finished textile products.',
      'How RE-BANATEX turns banana stems into fibre, fabric and finished textile products, step by step.'),
    ('products', 'Products', 'Catalogue',
      'Natural banana fibre materials and finished products. Request a quotation for any item or a custom specification.',
      'Browse RE-BANATEX banana fibre products and materials. Request quotations for retail, wholesale and custom orders.'),
    ('business', 'Business solutions', 'For brands, designers and manufacturers',
      'Wholesale and bulk orders, custom product development and fabric supply for organisations looking for sustainable materials.',
      'Wholesale, bulk orders, custom product development and banana fibre fabric supply from RE-BANATEX.'),
    ('sustainability', 'Sustainability & impact', 'Why it matters',
      'Turning agricultural by-products into textiles supports a circular economy, local employment and more responsible manufacturing.',
      'How RE-BANATEX contributes to waste reduction, a circular economy and community employment in Rwanda.'),
    ('gallery', 'Gallery', 'In pictures',
      'Raw materials, production, finished products, events and the communities we work with.',
      'Photographs of RE-BANATEX raw materials, manufacturing, products, events and community activities.'),
    ('careers', 'Careers', 'Work with us',
      'Join a team building a sustainable textile industry in Rwanda.',
      'Open positions at RE-BANATEX. Apply online for roles in production, design, sales and operations.'),
    ('news', 'News & updates', 'Latest',
      'Company news, product launches and stories from RE-BANATEX.',
      'News and updates from RE-BANATEX.'),
    ('contact', 'Contact us', 'Get in touch',
      'Questions about products, orders or partnerships? Send us a message and our team will respond.',
      'Contact RE-BANATEX by email, phone or WhatsApp, or send us a message online.'),
    ('visit', 'Visit our workshop', 'Factory visits',
      'Schools, partners, buyers and visitors can request a guided visit. Requests are reviewed and confirmed by our team.',
      'Request a guided visit to the RE-BANATEX production facility.'),
    ('faq', 'Frequently asked questions', 'Help',
      'Answers to common questions about our products, orders, visits and partnerships.',
      'Frequently asked questions about RE-BANATEX products, orders, visits and partnerships.'),
    ('quote', 'Request a quotation', 'Quotation',
      'Review the products you have selected, tell us quantities and requirements, and we will prepare a quotation.',
      'Request a quotation for RE-BANATEX products.'),
    ('privacy', 'Privacy policy', 'Legal',
      null,
      'How RE-BANATEX collects, uses and protects personal information submitted through this website.')
),
inserted as (
  insert into public.pages (key)
  select key from page_seed
  on conflict (key) do nothing
  returning id, key
)
insert into public.page_translations (page_id, locale, title, eyebrow, subtitle, meta_description)
select i.id, 'en', s.title, s.eyebrow, s.subtitle, s.meta_description
from inserted i join page_seed s using (key);

-- Privacy policy body: a factual description of what this website does with data.
-- RE-BANATEX must review it with legal counsel before launch.
update public.page_translations pt
set body = $md$
## What we collect
When you submit a form on this website we store the information you provide: your name, contact details, organisation, the content of your message and, for job applications, the documents you upload. We also store the language you used, the page you submitted from, a one-way hash of your IP address and your browser's user-agent, which help us prevent spam and abuse.

## Why we collect it
We use this information only to respond to your inquiry, prepare quotations, arrange visits and assess job applications.

## Who can access it
Submissions are stored in a secured database. Only authorised RE-BANATEX staff can access them, and job application documents are visible only to staff responsible for recruitment.

## How long we keep it
We keep submissions for as long as needed to handle your request and meet our legal obligations, after which they are deleted.

## Your rights
You can ask us to access, correct or delete your personal information by contacting us using the details on our contact page.
$md$
from public.pages p
where p.id = pt.page_id and p.key = 'privacy' and pt.locale = 'en';

-- Navigation -------------------------------------------------------------------
with nav (menu, href, label, sort_order) as (
  values
    ('header', '/about', 'About', 1),
    ('header', '/process', 'Process', 2),
    ('header', '/products', 'Products', 3),
    ('header', '/business', 'Business', 4),
    ('header', '/sustainability', 'Sustainability', 5),
    ('header', '/gallery', 'Gallery', 6),
    ('header', '/contact', 'Contact', 7),
    ('footer-company', '/about', 'About us', 1),
    ('footer-company', '/process', 'Our process', 2),
    ('footer-company', '/sustainability', 'Sustainability', 3),
    ('footer-company', '/careers', 'Careers', 4),
    ('footer-company', '/news', 'News', 5),
    ('footer-products', '/products', 'All products', 1),
    ('footer-products', '/business', 'Business solutions', 2),
    ('footer-products', '/quote', 'Request a quotation', 3),
    ('footer-support', '/contact', 'Contact', 1),
    ('footer-support', '/visit', 'Visit us', 2),
    ('footer-support', '/faq', 'FAQ', 3),
    ('footer-support', '/gallery', 'Gallery', 4),
    ('legal', '/privacy', 'Privacy policy', 1)
),
inserted as (
  insert into public.navigation_items (menu, href, sort_order)
  select menu, href, sort_order from nav
  returning id, menu, href
)
insert into public.navigation_item_translations (item_id, locale, label)
select i.id, 'en', n.label
from inserted i join nav n on n.menu = i.menu and n.href = i.href;

-- Business services named in the RE-BANATEX brief -------------------------------
with svc (slug, icon, inquiry_type, sort_order, title, summary) as (
  values
    ('wholesale-orders', 'package', 'wholesale', 1, 'Wholesale orders',
      'Regular supply of our products for retailers, concept stores and distributors.'),
    ('bulk-orders', 'boxes', 'bulk_order', 2, 'Bulk orders',
      'Large one-off orders for events, corporate gifting, hospitality and institutions.'),
    ('custom-product-development', 'pencil-ruler', 'custom_product', 3, 'Custom product development',
      'Work with our team to develop products to your design, size, finish and branding.'),
    ('fabric-supply', 'layers', 'fabric_supply', 4, 'Fabric & fibre supply',
      'Banana fibre and fabric for designers, fashion houses and textile manufacturers.'),
    ('partnerships', 'handshake', 'partnership', 5, 'Business partnerships',
      'Research, sourcing, distribution and impact partnerships with organisations that share our goals.'),
    ('custom-textile-requirements', 'settings-2', 'custom_product', 6, 'Custom textile requirements',
      'Specific fibre properties, weaves or finishes? Tell us your technical requirements.')
),
inserted as (
  insert into public.business_services (slug, icon, inquiry_type, sort_order)
  select slug, icon, inquiry_type, sort_order from svc
  on conflict (slug) do nothing
  returning id, slug
)
insert into public.business_service_translations (service_id, locale, title, summary)
select i.id, 'en', s.title, s.summary
from inserted i join svc s using (slug);

-- Home page sections (copy derived from the brief; review before launch) ----------
with sec (key, layout, sort_order, cta_href, eyebrow, heading, body, cta_label) as (
  values
    ('intro', 'text-image', 1, '/about', 'Who we are',
      'Turning an agricultural by-product into textiles',
      'After a banana harvest, the stem is usually left to rot. RE-BANATEX extracts its fibre and turns it into materials and finished products — combining local craftsmanship with textile innovation, made in Rwanda.',
      'Our story'),
    ('cta', 'cta', 99, '/business', 'Work with us',
      'Looking for sustainable materials or a manufacturing partner?',
      'Tell us about your project — wholesale, bulk, custom development or fabric supply — and our team will get back to you.',
      'Start a business inquiry')
),
pg as (select id from public.pages where key = 'home'),
inserted as (
  insert into public.page_sections (page_id, key, layout, sort_order, cta_href)
  select pg.id, sec.key, sec.layout, sec.sort_order, sec.cta_href from sec, pg
  on conflict (page_id, key) do nothing
  returning id, key
)
insert into public.page_section_translations (section_id, locale, eyebrow, heading, body, cta_label)
select i.id, 'en', s.eyebrow, s.heading, s.body, s.cta_label
from inserted i join sec s using (key);
