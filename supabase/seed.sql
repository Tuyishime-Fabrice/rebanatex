-- =============================================================================
-- DEVELOPMENT SEED: data for local development and automated tests.
-- Runs on `supabase db reset` only. NEVER run against production. The catalogue
-- below mirrors scripts/catalogue.json; production gets it through
-- `npm run content:import-catalogue`, after approval.
-- =============================================================================

-- Categories and products: scripts/catalogue.json (copied from www.rebanatex.rw). ------
-- Photos are added with `npm run content:import-catalogue` (it attaches them to these products).
insert into public.product_categories (id, slug, sort_order) values
  ('10000000-0000-0000-0000-000000000001', 'bags', 1),
  ('10000000-0000-0000-0000-000000000002', 'footwear', 2),
  ('10000000-0000-0000-0000-000000000003', 'fabric', 3);

insert into public.product_category_translations (category_id, locale, name, description) values
  ('10000000-0000-0000-0000-000000000001', 'en', 'Bags', 'Laptop bags, carry bags and backpacks made from banana fibre.'),
  ('10000000-0000-0000-0000-000000000002', 'en', 'Shoes', 'Shoes made from banana fibre.'),
  ('10000000-0000-0000-0000-000000000003', 'en', 'Fabric', 'Woven banana fibre fabric.');

insert into public.products (id, slug, sku, category_id, status, price_type, price, currency, unit, is_featured, sort_order) values
  ('20000000-0000-0000-0000-000000000001', 'laptop-bag', null, '10000000-0000-0000-0000-000000000001', 'published', 'fixed', 15000, 'RWF', 'piece', true, 1),
  ('20000000-0000-0000-0000-000000000002', 'carry-bag', null, '10000000-0000-0000-0000-000000000001', 'published', 'on_request', null, 'RWF', 'piece', true, 2),
  ('20000000-0000-0000-0000-000000000003', 'backpack', null, '10000000-0000-0000-0000-000000000001', 'published', 'on_request', null, 'RWF', 'piece', false, 3),
  ('20000000-0000-0000-0000-000000000004', 'mens-shoe', null, '10000000-0000-0000-0000-000000000002', 'published', 'fixed', 20000, 'RWF', 'pair', true, 4),
  ('20000000-0000-0000-0000-000000000005', 'biodegradable-fabric', null, '10000000-0000-0000-0000-000000000003', 'published', 'fixed', 7000, 'RWF', '1 m × 50 cm piece', true, 5),
  ('20000000-0000-0000-0000-000000000099', 'unreleased-prototype', 'SAMPLE-DRAFT-01', null, 'draft', 'on_request', null, 'RWF', 'piece', false, 99);

insert into public.product_translations (product_id, locale, name, short_description, description, material, highlights, tags) values
  ('20000000-0000-0000-0000-000000000001', 'en', 'Laptop Bag', 'Sustainably designed for everyday life, this laptop bag keeps your tech and documents secure.',
   'Sustainably designed for everyday life, this laptop bag is crafted from banana fibre for durability and style. Made for professionals and students, it keeps your tech and documents secure while reducing your environmental footprint.',
   'Banana fibre, with reinforced stitching and a water-resistant coating.', '{"Banana fibre","Reinforced stitching","Water-resistant coating"}', '{"Laptop bags"}'),
  ('20000000-0000-0000-0000-000000000002', 'en', 'Carry Bag', 'A stylish, sustainable bag handcrafted from banana fibre for everyday errands.',
   'A stylish, sustainable bag handcrafted from banana fibre for everyday errands. Lightweight yet durable, with sturdy handles and room for groceries, books or daily essentials.',
   'Banana fibre.', '{"Banana fibre","Sturdy handles"}', '{"Everyday bags"}'),
  ('20000000-0000-0000-0000-000000000003', 'en', 'Backpack', 'A durable backpack handcrafted from banana fibre for practical daily use.',
   'A durable backpack handcrafted from banana fibre for practical daily use.',
   'Banana fibre.', '{"Banana fibre"}', '{"Backpacks"}'),
  ('20000000-0000-0000-0000-000000000004', 'en', 'Men''s Shoe', 'Stylish, sustainable shoes crafted from banana fibre for everyday use.',
   'Handcrafted shoes made from banana fibre and natural materials. Lightweight, breathable and durable, for everyday casual and semi-formal wear.',
   'Banana fibre and natural materials.', '{"Banana fibre","Lightweight","Breathable"}', '{"Shoes"}'),
  ('20000000-0000-0000-0000-000000000005', 'en', 'Biodegradable Fabric', 'Woven fabric made from natural banana fibres, for fashion, home decor and packaging.',
   'Sustainably woven fabric made from natural banana fibres, fully biodegradable and ready for conscious creations. Suitable for clothing, home decor, upholstery and sustainable packaging.',
   'Natural banana fibre.', '{"Banana fibre","Biodegradable"}', '{"Fabric"}'),
  ('20000000-0000-0000-0000-000000000099', 'en', 'Unreleased prototype', 'Draft, must never appear publicly.', 'Draft product used to test publishing rules.', null, '{}', '{}');

with specs (id, product_id, sort_order, label, value) as (
  values
    ('30000000-0000-0000-0000-000000000001'::uuid, '20000000-0000-0000-0000-000000000005'::uuid, 1, 'Size', '1 m × 50 cm')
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
