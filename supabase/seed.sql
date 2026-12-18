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
