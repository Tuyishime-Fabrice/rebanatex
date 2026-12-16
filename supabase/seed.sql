-- =============================================================================
-- DEVELOPMENT SEED — sample data for local development and automated tests.
-- Runs on `supabase db reset` only. NEVER run against production: every row
-- below is illustrative and must be replaced by RE-BANATEX's verified content.
-- =============================================================================

-- Categories ---------------------------------------------------------------------
insert into public.product_categories (id, slug, sort_order) values
  ('10000000-0000-0000-0000-000000000001', 'fibre-and-yarn', 1),
  ('10000000-0000-0000-0000-000000000002', 'fabrics', 2),
  ('10000000-0000-0000-0000-000000000003', 'home-and-living', 3),
  ('10000000-0000-0000-0000-000000000004', 'accessories', 4);

insert into public.product_category_translations (category_id, locale, name, description) values
  ('10000000-0000-0000-0000-000000000001', 'en', 'Fibre & yarn', 'Raw and processed banana fibre for spinning, weaving and craft.'),
  ('10000000-0000-0000-0000-000000000002', 'en', 'Fabrics', 'Woven banana fibre and blended fabrics.'),
  ('10000000-0000-0000-0000-000000000003', 'en', 'Home & living', 'Table linen, decor and furnishings.'),
  ('10000000-0000-0000-0000-000000000004', 'en', 'Accessories', 'Bags and small accessories.'),
  ('10000000-0000-0000-0000-000000000001', 'fr', 'Fibres et fils', 'Fibre de bananier brute et transformée pour le filage, le tissage et l''artisanat.'),
  ('10000000-0000-0000-0000-000000000002', 'fr', 'Tissus', 'Tissus tissés en fibre de bananier et tissus mélangés.');

-- Products ----------------------------------------------------------------------
insert into public.products (id, slug, sku, category_id, status, price_type, price, currency, unit, min_order_quantity, availability, lead_time_days, is_featured, sort_order) values
  ('20000000-0000-0000-0000-000000000001', 'raw-banana-fibre', 'SAMPLE-FIB-001', '10000000-0000-0000-0000-000000000001', 'published', 'on_request', null, 'RWF', 'kg', 10, 'in_stock', 7, true, 1),
  ('20000000-0000-0000-0000-000000000002', 'banana-fibre-yarn', 'SAMPLE-YRN-001', '10000000-0000-0000-0000-000000000001', 'published', 'from', 18000, 'RWF', 'kg', 5, 'made_to_order', 14, false, 2),
  ('20000000-0000-0000-0000-000000000003', 'woven-banana-fibre-fabric', 'SAMPLE-FAB-001', '10000000-0000-0000-0000-000000000002', 'published', 'on_request', null, 'RWF', 'metre', 20, 'made_to_order', 21, true, 3),
  ('20000000-0000-0000-0000-000000000004', 'table-runner', 'SAMPLE-HOM-001', '10000000-0000-0000-0000-000000000003', 'published', 'fixed', 25000, 'RWF', 'piece', 1, 'in_stock', null, true, 4),
  ('20000000-0000-0000-0000-000000000005', 'placemat-set', 'SAMPLE-HOM-002', '10000000-0000-0000-0000-000000000003', 'published', 'fixed', 32000, 'RWF', 'set of 4', 1, 'limited', null, false, 5),
  ('20000000-0000-0000-0000-000000000006', 'tote-bag', 'SAMPLE-ACC-001', '10000000-0000-0000-0000-000000000004', 'published', 'fixed', 28000, 'RWF', 'piece', 1, 'in_stock', null, true, 6),
  ('20000000-0000-0000-0000-000000000007', 'unreleased-prototype', 'SAMPLE-DRAFT-01', '10000000-0000-0000-0000-000000000004', 'draft', 'on_request', null, 'RWF', 'piece', null, 'made_to_order', null, false, 7);

insert into public.product_translations (product_id, locale, name, short_description, description, material, care_instructions) values
  ('20000000-0000-0000-0000-000000000001', 'en', 'Raw banana fibre', 'Sample product — extracted, washed and sun-dried banana stem fibre.',
   'Sample product for development. Long, strong fibre extracted from banana stems after harvest. Suitable for spinning, rope making, paper and craft applications.',
   '100% banana fibre', 'Store dry, away from direct sunlight.'),
  ('20000000-0000-0000-0000-000000000002', 'en', 'Banana fibre yarn', 'Sample product — hand-spun yarn for weaving and knitting.',
   'Sample product for development. Hand-spun yarn made from processed banana fibre, available in natural tones.',
   'Banana fibre', 'Hand wash cold. Dry flat.'),
  ('20000000-0000-0000-0000-000000000003', 'en', 'Woven banana fibre fabric', 'Sample product — natural woven fabric for designers and manufacturers.',
   'Sample product for development. A natural, textured fabric woven from banana fibre yarn. Supplied by the metre for fashion, upholstery and interior applications.',
   'Banana fibre', 'Dry clean or gentle hand wash.'),
  ('20000000-0000-0000-0000-000000000004', 'en', 'Table runner', 'Sample product — handwoven runner with a natural finish.',
   'Sample product for development. A handwoven table runner with a natural sheen and texture.',
   'Banana fibre', 'Spot clean. Iron on low heat.'),
  ('20000000-0000-0000-0000-000000000005', 'en', 'Placemat set', 'Sample product — set of four woven placemats.',
   'Sample product for development. Four woven placemats made by artisans.',
   'Banana fibre', 'Wipe clean.'),
  ('20000000-0000-0000-0000-000000000006', 'en', 'Tote bag', 'Sample product — durable everyday tote.',
   'Sample product for development. A sturdy everyday tote combining banana fibre fabric with cotton lining.',
   'Banana fibre, cotton lining', 'Spot clean.'),
  ('20000000-0000-0000-0000-000000000007', 'en', 'Unreleased prototype', 'Draft — must never appear publicly.', 'Draft product used to test publishing rules.', null, null),
  ('20000000-0000-0000-0000-000000000001', 'fr', 'Fibre de bananier brute', 'Produit d''exemple — fibre extraite de la tige du bananier, lavée et séchée au soleil.',
   'Produit d''exemple pour le développement.', '100 % fibre de bananier', null);

with specs (id, product_id, sort_order, label, value) as (
  values
    ('30000000-0000-0000-0000-000000000001'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, 1, 'Width', '90 cm (sample)'),
    ('30000000-0000-0000-0000-000000000002'::uuid, '20000000-0000-0000-0000-000000000003'::uuid, 2, 'Weight', 'To be confirmed'),
    ('30000000-0000-0000-0000-000000000003'::uuid, '20000000-0000-0000-0000-000000000004'::uuid, 1, 'Dimensions', '35 × 180 cm (sample)'),
    ('30000000-0000-0000-0000-000000000004'::uuid, '20000000-0000-0000-0000-000000000006'::uuid, 1, 'Dimensions', '38 × 42 cm (sample)')
),
ins as (
  insert into public.product_specifications (id, product_id, sort_order)
  select id, product_id, sort_order from specs returning id
)
insert into public.product_specification_translations (specification_id, locale, label, value)
select s.id, 'en', s.label, s.value from specs s;

-- Manufacturing process (generic banana-fibre stages; confirm with RE-BANATEX) ----
with steps (n, icon, title, summary) as (
  values
    (1, 'sprout', 'Sourcing banana stems', 'Stems are collected from farmers after the fruit has been harvested.'),
    (2, 'scissors', 'Fibre extraction', 'The stem is split and the fibre is separated from the plant tissue.'),
    (3, 'droplets', 'Washing & drying', 'Fibres are washed and dried to remove residue and moisture.'),
    (4, 'wind', 'Softening & combing', 'Dry fibres are softened and combed into consistent strands.'),
    (5, 'spool', 'Spinning & weaving', 'Strands are spun into yarn and woven into fabric.'),
    (6, 'shirt', 'Finishing & making', 'Fabrics are finished and crafted into products, then quality checked.')
),
ins as (
  insert into public.process_steps (step_number, icon) select n, icon from steps returning id, step_number
)
insert into public.process_step_translations (step_id, locale, title, summary, description)
select ins.id, 'en', s.title, s.summary, s.summary from ins join steps s on s.n = ins.step_number;

-- Values -------------------------------------------------------------------------
with v (n, icon, title, description) as (
  values
    (1, 'recycle', 'Circularity', 'We see agricultural by-products as a resource.'),
    (2, 'hand-heart', 'Craftsmanship', 'We value skilled hands and careful finishing.'),
    (3, 'users', 'Community', 'We grow with the farmers and artisans we work with.'),
    (4, 'lightbulb', 'Innovation', 'We keep improving how natural fibres can be used.')
),
ins as (insert into public.company_values (icon, sort_order) select icon, n from v returning id, sort_order)
insert into public.company_value_translations (value_id, locale, title, description)
select ins.id, 'en', v.title, v.description from ins join v on v.n = ins.sort_order;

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

-- About page sections (sample copy) ------------------------------------------------
with sec (key, layout, sort_order, eyebrow, heading, body) as (
  values
    ('story', 'text-image', 1, 'Our story', 'Sample section — company story', 'Replace with RE-BANATEX''s verified company story and background.'),
    ('mission', 'text', 2, 'Mission', 'Sample section — mission', 'Replace with the approved mission statement.'),
    ('vision', 'text', 3, 'Vision', 'Sample section — vision', 'Replace with the approved vision statement.')
),
pg as (select id from public.pages where key = 'about'),
ins as (
  insert into public.page_sections (page_id, key, layout, sort_order)
  select pg.id, sec.key, sec.layout, sec.sort_order from sec, pg returning id, key
)
insert into public.page_section_translations (section_id, locale, eyebrow, heading, body)
select ins.id, 'en', s.eyebrow, s.heading, s.body from ins join sec s using (key);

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
