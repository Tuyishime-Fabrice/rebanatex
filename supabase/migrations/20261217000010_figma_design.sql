-- =============================================================================
-- RE-BANATEX — Content structures and default copy for the Figma redesign
-- ("RE-BANATEX — Website Redesign"). Copy below is taken from RE-BANATEX's own
-- design file; placeholders in that file ("[Price]", "Lorem ipsum", "[add
-- policy]") are deliberately NOT carried over. Existing content edited by staff
-- is never overwritten: every update checks that the old default is unchanged.
-- =============================================================================

-- Site-wide announcement bar and delivery note ---------------------------------
alter table public.site_settings
  add column announcement_href text check (announcement_href is null or announcement_href ~ '^(/|https://)');

alter table public.site_settings_translations
  add column announcement       text check (char_length(announcement) <= 200),
  add column announcement_label text check (char_length(announcement_label) <= 60),
  add column delivery_note      text check (char_length(delivery_note) <= 1000);

grant select (announcement_href) on public.site_settings to anon;

update public.site_settings set announcement_href = '/products' where id and announcement_href is null;
update public.site_settings_translations
set announcement = 'Hand-woven in Kigali from banana stems that would otherwise be burned.',
    announcement_label = 'Shop the collection'
where settings_id and locale = 'en' and announcement is null;

-- Product highlights (detail page chips) and tags (cards, search) --------------
create or replace function public.valid_text_list(items text[], max_items integer, max_length integer)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(array_length(items, 1), 0) <= max_items
     and not exists (select 1 from unnest(items) as item where item is null or char_length(item) not between 1 and max_length);
$$;

alter table public.product_translations
  add column highlights text[] not null default '{}' check (public.valid_text_list(highlights, 8, 80)),
  add column tags       text[] not null default '{}' check (public.valid_text_list(tags, 6, 40));

-- The catalogue query also returns tags for product cards.
drop function public.list_products(text, text, text, text, public.product_availability, boolean, text, integer, integer);
create function public.list_products(
  p_locale        text,
  p_fallback      text default 'en',
  p_search        text default null,
  p_category_slug text default null,
  p_availability  public.product_availability default null,
  p_featured_only boolean default false,
  p_sort          text default 'featured',
  p_limit         integer default 12,
  p_offset        integer default 0
)
returns table (
  id                 uuid,
  slug               text,
  name               text,
  short_description  text,
  material           text,
  tags               text[],
  price_type         public.product_price_type,
  price              numeric,
  currency           text,
  unit               text,
  availability       public.product_availability,
  is_featured        boolean,
  category_slug      text,
  category_name      text,
  image_path         text,
  image_alt          text,
  total_count        bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with base as (
    select
      p.id, p.slug, p.price_type, p.price, p.currency::text as currency, p.unit,
      p.availability, p.is_featured, p.sort_order, p.published_at,
      coalesce(t.name, f.name) as name,
      coalesce(t.short_description, f.short_description) as short_description,
      coalesce(t.material, f.material) as material,
      case when t.name is not null then t.tags else f.tags end as tags,
      c.slug as category_slug,
      coalesce(ct.name, cf.name) as category_name,
      coalesce(t.search_vector, f.search_vector) as search_vector
    from public.products p
    left join public.product_translations t on t.product_id = p.id and t.locale = p_locale
    left join public.product_translations f on f.product_id = p.id and f.locale = p_fallback
    left join public.product_categories c on c.id = p.category_id
    left join public.product_category_translations ct on ct.category_id = c.id and ct.locale = p_locale
    left join public.product_category_translations cf on cf.category_id = c.id and cf.locale = p_fallback
    where p.status = 'published'
      and coalesce(t.name, f.name) is not null
      and (p_category_slug is null or c.slug = p_category_slug)
      and (p_availability is null or p.availability = p_availability)
      and (not p_featured_only or p.is_featured)
  ),
  filtered as (
    select b.*,
      case
        when nullif(trim(p_search), '') is null then 0
        else ts_rank(b.search_vector, websearch_to_tsquery('simple', p_search))
      end as rank
    from base b
    where nullif(trim(p_search), '') is null
       or b.search_vector @@ websearch_to_tsquery('simple', p_search)
       or b.name operator(extensions.%) p_search
       or b.name ilike '%' || replace(replace(trim(p_search), '%', '\%'), '_', '\_') || '%'
       or exists (select 1 from unnest(b.tags) as tag where tag ilike '%' || replace(replace(trim(p_search), '%', '\%'), '_', '\_') || '%')
  )
  select
    f.id, f.slug, f.name, f.short_description, f.material, f.tags, f.price_type, f.price,
    f.currency, f.unit, f.availability, f.is_featured, f.category_slug, f.category_name,
    img.storage_path as image_path,
    img.alt_text as image_alt,
    count(*) over () as total_count
  from filtered f
  left join lateral (
    select pi.storage_path, pi.alt_text
    from public.product_images pi
    where pi.product_id = f.id
    order by pi.is_primary desc, pi.sort_order, pi.created_at
    limit 1
  ) img on true
  order by
    case when p_sort = 'relevance' then f.rank end desc nulls last,
    case when p_sort = 'featured' then f.is_featured end desc,
    case when p_sort = 'newest' then f.published_at end desc nulls last,
    case when p_sort = 'name' then f.name end asc,
    f.sort_order, f.name
  limit least(greatest(p_limit, 1), 48)
  offset greatest(p_offset, 0);
$$;
comment on function public.list_products is
  'Public catalogue query: published products only (enforced by RLS too), localized with fallback, searchable and paginated.';
grant execute on function public.list_products(text, text, text, text, public.product_availability, boolean, text, integer, integer) to anon, authenticated;

-- Published product counts per category (shop filter chips) ---------------------
create or replace function public.product_category_counts()
returns table (category_slug text, product_count bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.slug, count(p.id)
  from public.products p
  join public.product_categories c on c.id = p.category_id and c.is_published
  where p.status = 'published'
  group by c.slug;
$$;
grant execute on function public.product_category_counts() to anon, authenticated;

-- Newsletter sign-ups ("Join our sustainable journey") --------------------------
create table public.newsletter_subscribers (
  id               uuid primary key default gen_random_uuid(),
  email            text not null unique
                   check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254 and email = lower(email)),
  locale           text references public.languages (code) on update cascade on delete set null,
  consent_given    boolean not null check (consent_given),
  source_path      text check (char_length(source_path) <= 300),
  ip_hash          text,
  unsubscribed_at  timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index newsletter_subscribers_created_idx on public.newsletter_subscribers (created_at desc);
create trigger newsletter_subscribers_updated_at before update on public.newsletter_subscribers
  for each row execute function public.set_updated_at();

alter table public.newsletter_subscribers enable row level security;
create policy "newsletter_subscribers: operations read" on public.newsletter_subscribers
  for select to authenticated using (public.can_manage_operations());
create policy "newsletter_subscribers: operations update" on public.newsletter_subscribers
  for update to authenticated using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "newsletter_subscribers: operations delete" on public.newsletter_subscribers
  for delete to authenticated using (public.can_manage_operations());
revoke all on public.newsletter_subscribers from anon;

-- New pages: Materials (from the design) and Terms (unpublished until legal text exists)
with page_seed (key, is_published, title, eyebrow, subtitle, meta_description) as (
  values
    ('materials', true, 'The materials', 'Banana fabric',
      'Hand-woven banana fibre fabric for fashion, home décor, upholstery and sustainable packaging — strong, natural and fully biodegradable.',
      'Banana fibre fabric by RE-BANATEX: strong, natural and fully biodegradable, hand-woven in Rwanda.'),
    ('terms', false, 'Terms of service', 'Legal', null,
      'Terms of service for the RE-BANATEX website.')
),
inserted as (
  insert into public.pages (key, is_published)
  select key, is_published from page_seed
  on conflict (key) do nothing
  returning id, key
)
insert into public.page_translations (page_id, locale, title, eyebrow, subtitle, meta_description)
select i.id, 'en', s.title, s.eyebrow, s.subtitle, s.meta_description
from inserted i join page_seed s using (key);

-- Header menu from the design (only replaces the untouched original defaults) ----
do $$
declare
  untouched boolean;
begin
  select coalesce(bool_and(n.updated_at = n.created_at), true)
         and count(*) = 7
         and bool_and(n.href in ('/about', '/process', '/products', '/business', '/sustainability', '/gallery', '/contact'))
  into untouched
  from public.navigation_items n
  where n.menu = 'header';

  if untouched then
    delete from public.navigation_items where menu = 'header';
    with nav (href, label, sort_order) as (
      values ('/', 'Home', 1), ('/products', 'Shop', 2), ('/materials', 'Materials', 3), ('/process', 'Process', 4), ('/about', 'About', 5)
    ),
    ins as (
      insert into public.navigation_items (menu, href, sort_order)
      select 'header', href, sort_order from nav returning id, href
    )
    insert into public.navigation_item_translations (item_id, locale, label)
    select ins.id, 'en', nav.label from ins join nav using (href);
  end if;
end;
$$;

-- Home copy from the design --------------------------------------------------------
update public.page_translations pt
set title = 'Textiles grown from what the harvest leaves behind.',
    subtitle = 'RE-BANATEX is building Rwanda''s sustainable textile material industry by transforming agricultural waste into innovative, locally manufactured fabrics for the fashion and lifestyle industries.'
from public.pages p
where p.id = pt.page_id and p.key = 'home' and pt.locale = 'en'
  and pt.title = 'Banana fibre textiles, made in Rwanda';

update public.page_section_translations st
set eyebrow = 'About us',
    heading = 'Building Rwanda''s sustainable textile industry',
    body = 'RE-BANATEX is a Rwandan textile innovation company transforming locally available agricultural waste, particularly banana stems, into innovative, durable and sustainable textile materials. By connecting local farmers, material innovation and the fashion industry, we turn what is left behind after harvest into valuable textile resources, creating opportunities for local production and more sustainable alternatives to conventional imported fabrics.

> We are transforming agricultural waste into the future of locally made textiles.'
from public.page_sections s join public.pages p on p.id = s.page_id
where st.section_id = s.id and p.key = 'home' and s.key = 'intro' and st.locale = 'en'
  and st.heading = 'Turning an agricultural by-product into textiles';

update public.page_section_translations st
set eyebrow = null,
    heading = 'Custom banana fiber solutions, woven for your brand.',
    body = 'From corporate gift bags and branded packaging to fabric for your next collection — we develop products to your requirements.',
    cta_label = 'Start a custom order'
from public.page_sections s join public.pages p on p.id = s.page_id
where st.section_id = s.id and p.key = 'home' and s.key = 'cta' and st.locale = 'en'
  and st.heading = 'Looking for sustainable materials or a manufacturing partner?';

update public.page_sections s set cta_href = '/business?type=custom_product#inquiry'
from public.pages p
where p.id = s.page_id and p.key = 'home' and s.key = 'cta' and s.cta_href = '/business';

with sec (key, layout, sort_order, cta_href, eyebrow, heading, body, cta_label) as (
  values
    ('fabric', 'text-image', 3, '/materials', null,
      'Banana fabric, strong, natural and fully biodegradable.',
      'Woven from fibers we extract from discarded banana trunks. Ideal for fashion, home decor, upholstery and sustainable packaging.',
      'Order fabric'),
    ('impact-story', 'image-text', 4, null, null,
      'The environmental impact',
      'What if the waste left behind after harvest could become something valuable?

Every year, banana harvests leave behind stems that are often discarded. At RE-BANATEX, we see this not as waste, but as an opportunity to create new materials, support local farmers, and rethink how textiles are made.

By transforming banana stems into natural fibers, we give agricultural leftovers a new purpose while contributing to a more responsible and locally driven textile industry.

> The raw material behind our products is a by-product of the banana harvest — turning what is left behind into something worth creating.',
      null)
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

-- The four process phases from the design (only when none exist yet) ---------------
do $$
begin
  if not exists (select 1 from public.process_steps) then
    with steps (n, icon, title, summary) as (
      values
        (1, 'sprout', 'Collecting banana stems', 'We buy discarded stems directly from local farmers — extra income for material that would otherwise be burned.'),
        (2, 'cog', 'Extracting fibers', 'A custom extractor, engineered locally, separates strong fibers that are then dried in the sun — no chemicals.'),
        (3, 'spool', 'Hand weaving', 'Skilled artisans weave the sun-dried fibers into durable fabric using time-honoured techniques.'),
        (4, 'shopping-bag', 'Making products', 'Local artisans turn the woven fabric into bags, shoes and accessories built to last.')
    ),
    ins as (
      insert into public.process_steps (step_number, icon) select n, icon from steps returning id, step_number
    )
    insert into public.process_step_translations (step_id, locale, title, summary, description)
    select ins.id, 'en', s.title, s.summary, s.summary from ins join steps s on s.n = ins.step_number;
  end if;
end;
$$;

-- Shop page title from the design ---------------------------------------------------
update public.page_translations pt
set title = 'The collection', eyebrow = null
from public.pages p
where p.id = pt.page_id and p.key = 'products' and pt.locale = 'en' and pt.title = 'Products';

-- About page copy from the design ------------------------------------------------------
update public.page_translations pt
set title = 'A banana trunk is not waste until you waste it.',
    eyebrow = null,
    subtitle = 'We are a Rwandan green company turning banana stem waste into sustainable textiles — and creating economic opportunities for the communities who grow them.'
from public.pages p
where p.id = pt.page_id and p.key = 'about' and pt.locale = 'en' and pt.title = 'About RE-BANATEX';

with sec (key, layout, sort_order, cta_href, eyebrow, heading, body, cta_label) as (
  values
    ('story', 'text', 1, null, 'Our story', 'The inspiration behind RE-BANATEX.',
      'RE-BANATEX was born from a simple observation: Rwanda''s abundant banana plantations produced not only delicious fruit but also tons of agricultural waste in the form of banana stems and leaves.

Our founder noticed how these materials were often discarded or burned, creating environmental issues while wasting a potentially valuable resource.

Inspired by traditional craftsmanship and modern sustainability principles, we began experimenting with processing techniques to transform these byproducts into durable, beautiful fabrics.

Today, RE-BANATEX is a pioneer in eco-friendly textile production in Rwanda, creating economic opportunities for local communities while promoting sustainable practices in agriculture and manufacturing.', null),
    ('approach', 'feature', 2, '/process', 'Our approach', 'Waste is our raw material.', null, 'Our process'),
    ('mission', 'text', 3, null, null, 'Mission',
      'To transform agricultural waste into high-quality, sustainable textiles while empowering local communities, preserving traditional craftsmanship and promoting environmental stewardship in Rwanda and beyond.', null),
    ('vision', 'text', 4, null, null, 'Vision',
      'To become the leading sustainable textile company in Africa, recognised globally for our innovative approach to the circular economy, exceptional product quality and positive impact.', null),
    ('values', 'text', 5, null, null, 'Values',
      'Zero waste production, community empowerment, eco-friendly materials and respect for local craft.', null)
),
pg as (select id from public.pages where key = 'about'),
inserted as (
  insert into public.page_sections (page_id, key, layout, sort_order, cta_href)
  select pg.id, sec.key, sec.layout, sec.sort_order, sec.cta_href from sec, pg
  on conflict (page_id, key) do nothing
  returning id, key
)
insert into public.page_section_translations (section_id, locale, eyebrow, heading, body, cta_label)
select i.id, 'en', s.eyebrow, s.heading, s.body, s.cta_label
from inserted i join sec s using (key);

-- The five principles ("What we stand for") -------------------------------------------
do $$
begin
  if not exists (select 1 from public.company_values) then
    with v (n, icon, title, description) as (
      values
        (1, 'recycle', 'Zero waste', 'We use the stems that are discarded after every harvest.'),
        (2, 'users', 'Community', 'Farmers and artisans earn from every piece we make.'),
        (3, 'leaf', 'Materials', 'Biodegradable by design, from fiber to finished product.'),
        (4, 'palette', 'Craft', 'Traditional Rwandan patterns, contemporary design.'),
        (5, 'globe', 'Local', 'Engineered, woven and sewn in Rwanda.')
    ),
    ins as (insert into public.company_values (icon, sort_order) select icon, n from v returning id, sort_order)
    insert into public.company_value_translations (value_id, locale, title, description)
    select ins.id, 'en', v.title, v.description from ins join v on v.n = ins.sort_order;
  end if;
end;
$$;

-- Process page: phase details, benefits and "the result" -------------------------------
update public.process_step_translations st
set description = d.description
from public.process_steps s
join (values
  (1, 'Our process begins by partnering with local farmers to collect discarded banana stems — an abundant byproduct that is often burned or thrown away.

Instead of contributing to air pollution through burning, we divert these stems toward sustainable uses, supporting livelihoods along the way.

- **Supporting farmers** Extra income for material that would otherwise be wasted.
- **Reducing emissions** Fewer stems burned or dumped in the fields.'),
  (2, 'Collected stems come to our facility, where a custom fiber extractor separates strong, flexible fibers from the trunks.

The raw fibers are then hung in the sun to dry naturally, without chemicals.

- **Locally engineered** Designed by local mechanical engineers.
- **Natural sun drying** No chemicals or energy-intensive drying.'),
  (3, 'Once sun-dried, the fibers are ready for careful hand weaving by our skilled artisans.

Time-honoured techniques create durable fabric with minimal environmental impact and celebrate local skill and culture.

- **Handcrafted quality** Each fabric woven manually with precision.
- **Cultural craftsmanship** Honouring local artistry and practice.'),
  (4, 'In the final phase, woven banana fabric is transformed into finished products by skilled local artisans.

This hands-on work supports local jobs and preserves traditional craft, offering a durable alternative to fast fashion.

- **Local artisan work** Skilled jobs and fair incomes.
- **Thoughtful design** Modern style built to last.')
) as d (n, description) on d.n = s.step_number
where st.step_id = s.id and st.locale = 'en' and st.description = st.summary;

update public.page_translations pt
set title = 'From discarded stems to textile products.',
    eyebrow = 'Our process',
    subtitle = 'We transform banana stems that would otherwise go to waste into durable, beautiful textiles through a four-phase process built with farmers, local engineers and artisans.'
from public.pages p
where p.id = pt.page_id and p.key = 'process' and pt.locale = 'en' and pt.title = 'From banana stem to finished textile';

with sec (key, layout, sort_order, cta_href, eyebrow, heading, body, cta_label) as (
  values
    ('benefit-1', 'text', 1, null, null, 'Supporting farmers', 'We buy discarded stems directly from local farmers, providing extra income for material that would otherwise be wasted.', null),
    ('benefit-2', 'text', 2, null, null, 'Reducing waste & emissions', 'We divert stems from burning or dumping, reducing pollution while creating sustainable value.', null),
    ('benefit-3', 'text', 3, null, null, 'Locally engineered', 'Our extractor was designed by local mechanical engineers to maximise fiber yield and quality.', null),
    ('benefit-4', 'text', 4, null, null, 'Natural sun drying', 'Fibers are air-dried under the sun — no chemicals or energy-intensive processes.', null),
    ('benefit-5', 'text', 5, null, null, 'Handcrafted quality', 'Each fabric is woven manually with precision and care, so every textile is unique.', null),
    ('benefit-6', 'text', 6, null, null, 'Cultural craftsmanship', 'The process honours local artistry and sustainable practice while supporting communities.', null),
    ('result', 'cta', 20, '/products', 'The result', 'From waste to wonderful.', 'A range of sustainable, beautifully crafted products that turn agricultural waste into everyday essentials.', 'Shop the collection')
),
pg as (select id from public.pages where key = 'process'),
inserted as (
  insert into public.page_sections (page_id, key, layout, sort_order, cta_href)
  select pg.id, sec.key, sec.layout, sec.sort_order, sec.cta_href from sec, pg
  on conflict (page_id, key) do nothing
  returning id, key
)
insert into public.page_section_translations (section_id, locale, eyebrow, heading, body, cta_label)
select i.id, 'en', s.eyebrow, s.heading, s.body, s.cta_label
from inserted i join sec s using (key);

-- Materials page introduction from the design --------------------------------------------
update public.page_translations pt
set subtitle = 'Every piece starts as a banana stem a farmer would otherwise burn. Hand-woven and sewn by artisans in Rwanda, and fully biodegradable at the end of its life.'
from public.pages p
where p.id = pt.page_id and p.key = 'materials' and pt.locale = 'en';

-- Shop introduction from the design ------------------------------------------------------
update public.page_translations pt
set subtitle = 'Every piece starts as a banana stem a farmer would otherwise burn. Hand-woven and sewn by artisans in Rwanda, and fully biodegradable at the end of its life.'
from public.pages p
where p.id = pt.page_id and p.key = 'products' and pt.locale = 'en'
  and pt.subtitle like 'Natural banana fibre materials and finished products.%';
