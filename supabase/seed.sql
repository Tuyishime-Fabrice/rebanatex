-- =============================================================================
-- DEVELOPMENT SEED — sample data for local development and automated tests.
-- Runs on `supabase db reset` only. NEVER run against production: every row
-- below is illustrative and must be replaced by RE-BANATEX's verified content.
-- =============================================================================

-- Categories (from the Figma design) ---------------------------------------------
insert into public.product_categories (id, slug, sort_order) values
  ('10000000-0000-0000-0000-000000000001', 'bags', 1),
  ('10000000-0000-0000-0000-000000000002', 'footwear', 2),
  ('10000000-0000-0000-0000-000000000003', 'fabric', 3),
  ('10000000-0000-0000-0000-000000000004', 'custom', 4);

insert into public.product_category_translations (category_id, locale, name, description) values
  ('10000000-0000-0000-0000-000000000001', 'en', 'Bags', 'Laptop bags, carry bags and backpacks made from banana fiber.'),
  ('10000000-0000-0000-0000-000000000002', 'en', 'Footwear', 'Breathable banana fiber shoes, slides and sandals.'),
  ('10000000-0000-0000-0000-000000000003', 'en', 'Fabric', 'Hand-woven banana fiber fabric.'),
  ('10000000-0000-0000-0000-000000000004', 'en', 'Custom', 'Bespoke products and packaging for your brand.'),
  ('10000000-0000-0000-0000-000000000001', 'fr', 'Sacs', 'Sacs pour ordinateur, cabas et sacs à dos en fibre de bananier.'),
  ('10000000-0000-0000-0000-000000000003', 'fr', 'Tissu', 'Tissu en fibre de bananier tissé à la main.');

-- Products (catalogue shown in the Figma design; prices as shown there) ------------
insert into public.products (id, slug, sku, category_id, status, price_type, price, currency, unit, min_order_quantity, availability, lead_time_days, is_featured, sort_order) values
  ('20000000-0000-0000-0000-000000000001', 'laptop-bag', 'RBX-BAG-001', '10000000-0000-0000-0000-000000000001', 'published', 'fixed', 15000, 'RWF', 'piece', 1, 'made_to_order', null, true, 1),
  ('20000000-0000-0000-0000-000000000002', 'carry-bag', 'RBX-BAG-002', '10000000-0000-0000-0000-000000000001', 'published', 'fixed', 15000, 'RWF', 'piece', 1, 'made_to_order', null, true, 2),
  ('20000000-0000-0000-0000-000000000003', 'biodegradable-fabric', 'RBX-FAB-001', '10000000-0000-0000-0000-000000000003', 'published', 'fixed', 7000, 'RWF', 'panel', 1, 'in_stock', null, true, 6),
  ('20000000-0000-0000-0000-000000000004', 'backpack', 'RBX-BAG-003', '10000000-0000-0000-0000-000000000001', 'published', 'fixed', 20000, 'RWF', 'piece', 1, 'made_to_order', null, false, 3),
  ('20000000-0000-0000-0000-000000000005', 'slides-and-sandals', 'RBX-FTW-002', '10000000-0000-0000-0000-000000000002', 'published', 'on_request', null, 'RWF', 'pair', 1, 'made_to_order', null, false, 5),
  ('20000000-0000-0000-0000-000000000006', 'eco-friendly-shoes', 'RBX-FTW-001', '10000000-0000-0000-0000-000000000002', 'published', 'fixed', 20000, 'RWF', 'pair', 1, 'made_to_order', null, true, 4),
  ('20000000-0000-0000-0000-000000000008', 'custom-orders', 'RBX-CUS-001', '10000000-0000-0000-0000-000000000004', 'published', 'from', 15000, 'RWF', null, null, 'made_to_order', null, false, 7),
  ('20000000-0000-0000-0000-000000000007', 'unreleased-prototype', 'SAMPLE-DRAFT-01', '10000000-0000-0000-0000-000000000004', 'draft', 'on_request', null, 'RWF', 'piece', null, 'made_to_order', null, false, 8);

insert into public.product_translations (product_id, locale, name, short_description, description, material, care_instructions, highlights, tags) values
  ('20000000-0000-0000-0000-000000000001', 'en', 'Laptop Bag', 'Quilted banana fiber with reinforced stitching and a water-resistant coating.',
   'Sustainably designed for everyday life, crafted from banana fiber for durability and style. Perfect for professionals and students — it keeps your tech and documents secure while reducing your environmental footprint.',
   '100% biodegradable banana fiber with a water-resistant coating.', null,
   '{"100% biodegradable banana fiber","Reinforced stitching","Water-resistant coating"}', '{"Corporate","Laptop bags"}'),
  ('20000000-0000-0000-0000-000000000002', 'en', 'Carry Bag', 'Lightweight yet durable, with sturdy handles for everyday errands.',
   'A lightweight carry bag woven from banana fiber, with sturdy handles for everyday use.',
   '100% biodegradable banana fiber.', null, '{"100% biodegradable banana fiber","Sturdy handles"}', '{"Corporate","Everyday"}'),
  ('20000000-0000-0000-0000-000000000004', 'en', 'Backpack', 'A durable backpack handcrafted from banana fiber for daily use.',
   'A durable backpack handcrafted from banana fiber by local artisans.', '100% biodegradable banana fiber.', null,
   '{"Handcrafted","100% biodegradable banana fiber"}', '{"Corporate","Laptop bags"}'),
  ('20000000-0000-0000-0000-000000000006', 'en', 'Eco-Friendly Shoes', 'Breathable and lightweight, for casual and semi-formal wear.',
   'Breathable and lightweight banana fiber shoes for casual and semi-formal wear.', 'Banana fiber upper.', null,
   '{"Breathable","Lightweight"}', '{"Corporate","Biodegradable"}'),
  ('20000000-0000-0000-0000-000000000005', 'en', 'Slides & Sandals', 'Banana fiber lifestyle pieces in seasonal colours.',
   'Banana fiber slides and sandals in seasonal colours.', 'Banana fiber.', null, '{}', '{"Homewears","Biodegradable"}'),
  ('20000000-0000-0000-0000-000000000003', 'en', 'Biodegradable Fabric', 'Hand-woven banana fabric · 1m × 50cm panel.',
   'Woven from fibers we extract from discarded banana trunks. Ideal for fashion, home decor, upholstery and sustainable packaging.',
   'Banana fiber, machine-extracted and sun-dried, hand-woven.', null,
   '{"100% biodegradable","Hand-woven in Rwanda"}', '{"Banana fiber","Biodegradable"}'),
  ('20000000-0000-0000-0000-000000000008', 'en', 'Custom Orders', 'Bespoke products and packaging for your brand.',
   'Tailored banana fiber products for businesses — from corporate gift bags and branded packaging to fabric for your next collection.',
   null, null, '{"Your logo, size or colour"}', '{"Banana fiber","Biodegradable"}'),
  ('20000000-0000-0000-0000-000000000007', 'en', 'Unreleased prototype', 'Draft — must never appear publicly.', 'Draft product used to test publishing rules.', null, null, '{}', '{}'),
  ('20000000-0000-0000-0000-000000000001', 'fr', 'Sac pour ordinateur', 'Fibre de bananier matelassée, coutures renforcées.',
   'Conçu de manière durable pour le quotidien, en fibre de bananier.', 'Fibre de bananier 100 % biodégradable.', null, '{}', '{}');

with specs (id, product_id, sort_order, label, value) as (
  values
    ('30000000-0000-0000-0000-000000000001'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, 1, 'Fiber source', 'Discarded banana stems, Rwanda'),
    ('30000000-0000-0000-0000-000000000002'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, 2, 'Processing', 'Machine-extracted, sun-dried, no chemicals'),
    ('30000000-0000-0000-0000-000000000003'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, 3, 'Construction', 'Hand-woven by local artisans'),
    ('30000000-0000-0000-0000-000000000004'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, 4, 'End of life', '100% biodegradable'),
    ('30000000-0000-0000-0000-000000000005'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, 5, 'Format', '1 m × 50 cm'),
    ('30000000-0000-0000-0000-000000000006'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 1, 'Material', '100% biodegradable banana fiber'),
    ('30000000-0000-0000-0000-000000000007'::uuid, '20000000-0000-0000-0000-000000000001'::uuid, 2, 'Finish', 'Water-resistant coating')
),
ins as (
  insert into public.product_specifications (id, product_id, sort_order)
  select id, product_id, sort_order from specs
  returning id
)
insert into public.product_specification_translations (specification_id, locale, label, value)
select s.id, 'en', s.label, s.value from specs s;

-- Contact details shown in the design (development only; set real ones in Site settings) --
update public.site_settings
set contact_email = 'info@rebanatex.com', phone = '+250 795 451 751', city = 'Kigali', country = 'Rwanda'
where id;

-- Founder quote from the design (sample: consent to be confirmed by RE-BANATEX) ----
with t as (
  insert into public.testimonials (author_name, author_title, organization, consent_confirmed, is_published, sort_order)
  values ('Jonathan Shauri Kalibatha', 'Founder & CEO', 'RE-BANATEX', true, true, 1)
  returning id
)
insert into public.testimonial_translations (testimonial_id, locale, quote)
select t.id, 'en', 'Design is a connecting tool between people, economics and the environment — and out of this communion, understanding and respect, new ideas and products with integrity can come about.'
from t;

-- FAQs ---------------------------------------------------------------------------
with f (n, category, q, a) as (
  values
    (1, 'products', 'What is banana fibre?', 'Banana fibre is a natural fibre extracted from the stem of the banana plant after harvest. (Sample answer — replace with RE-BANATEX''s own.)'),
    (2, 'orders', 'Do you accept wholesale and custom orders?', 'Yes. Use the business inquiry form to share quantities and requirements and our team will prepare a quotation. (Sample answer.)'),
    (3, 'visits', 'Can I visit the workshop?', 'Visits are possible by appointment. Submit a visit request and our team will confirm a date. (Sample answer.)')
),
ins as (insert into public.faqs (category, sort_order) select category, n from f returning id, sort_order)
insert into public.faq_translations (faq_id, locale, question, answer)
select ins.id, 'en', f.q, f.a from ins join f on f.n = ins.sort_order;

-- Impact metric (unverified sample: stays unpublished, demonstrates the rule) -------
insert into public.impact_metrics (value, unit, icon, is_verified, is_published, sort_order)
values (0, 'kg', 'recycle', false, false, 1);

-- Team shown in the design (development only; photos and bios come from RE-BANATEX) ---
with m (n, name, role) as (
  values (1, 'Jonathan Shauri Kalibatha', 'Founder & CEO'), (2, 'Clement', 'Head of Production'), (3, 'Prosper', 'Design Director'), (4, 'Sidhart Bohra', 'Chief of Finance')
),
ins as (insert into public.team_members (full_name, sort_order, is_published) select name, n, true from m returning id, sort_order)
insert into public.team_member_translations (team_member_id, locale, role_title)
select ins.id, 'en', m.role from ins join m on m.n = ins.sort_order;

-- Job opening (sample) -------------------------------------------------------------
insert into public.job_openings (id, slug, department, location, employment_type, positions_count, application_deadline, status)
values ('40000000-0000-0000-0000-000000000001', 'production-assistant-sample', 'Production', 'Rwanda', 'full_time', 1,
        (current_date + 30), 'open'),
       ('40000000-0000-0000-0000-000000000002', 'closed-role-sample', 'Sales', 'Rwanda', 'contract', 1,
        (current_date - 1), 'closed');
insert into public.job_opening_translations (job_opening_id, locale, title, summary, description, responsibilities, requirements) values
  ('40000000-0000-0000-0000-000000000001', 'en', 'Production assistant (sample)', 'Sample vacancy for development and testing.',
   'This is a sample vacancy used for development and testing.', E'- Support fibre processing\n- Maintain quality records', E'- Attention to detail\n- Willingness to learn'),
  ('40000000-0000-0000-0000-000000000002', 'en', 'Closed role (sample)', 'Closed sample vacancy.', 'Closed sample vacancy.', null, null);

-- News post (sample) ----------------------------------------------------------------
insert into public.posts (id, slug, status, published_at)
values ('50000000-0000-0000-0000-000000000001', 'sample-update', 'published', now() - interval '2 days');
insert into public.post_translations (post_id, locale, title, excerpt, body)
values ('50000000-0000-0000-0000-000000000001', 'en', 'Sample company update',
        'A sample post used for development.', E'This is a sample post used to develop and test the news section.\n\nReplace it with real company news.');

-- Footer "Shop" column as in the design (links to the sample catalogue above) -------
delete from public.navigation_items where menu = 'footer-products';
with nav (href, label, sort_order) as (
  values ('/products/laptop-bag', 'Laptop bag', 1), ('/products/carry-bag', 'Carry bag', 2),
         ('/products?category=footwear', 'Shoes', 3), ('/products/biodegradable-fabric', 'Banana fabric', 4),
         ('/products/custom-orders', 'Custom orders', 5)
),
ins as (
  insert into public.navigation_items (menu, href, sort_order)
  select 'footer-products', href, sort_order from nav returning id, href
)
insert into public.navigation_item_translations (item_id, locale, label)
select ins.id, 'en', nav.label from ins join nav using (href);

-- Partners from the design's logo strip: verified and published here so they show
-- in development. In production an administrator confirms each one.
update public.partners set is_verified = true, is_published = true where kind = 'partner';
