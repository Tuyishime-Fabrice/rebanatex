-- =============================================================================
-- RE-BANATEX — Cart wording, Shop and Contact details from the Figma redesign.
-- As before, staff edits are never overwritten: each update checks that the
-- previous default is still in place.
-- =============================================================================

-- "Sort: Featured" in the shop follows the order staff set on products
-- (sort_order). The is_featured flag only chooses what the home page shows.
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
    case when p_sort = 'newest' then f.published_at end desc nulls last,
    case when p_sort = 'name' then f.name end asc,
    f.sort_order, f.name
  limit least(greatest(p_limit, 1), 48)
  offset greatest(p_offset, 0);
$$;
comment on function public.list_products is
  'Public catalogue query: published products only (enforced by RLS too), localized with fallback, searchable and paginated.';
grant execute on function public.list_products(text, text, text, text, public.product_availability, boolean, text, integer, integer) to anon, authenticated;


-- The cart page (route /quote): "Check out" sends an order request, no payment.
update public.page_translations pt
set title = 'Your cart',
    eyebrow = null,
    subtitle = 'Review your pieces and check out. We send your order to our team, who confirm price, availability and delivery with you — no payment is taken online.',
    meta_description = 'Your RE-BANATEX cart.'
from public.pages p
where p.id = pt.page_id and p.key = 'quote' and pt.locale = 'en'
  and pt.title = 'Request a quotation';

-- Shop: custom-order feature under the value strip -----------------------------
with sec (key, layout, sort_order, cta_href, eyebrow, heading, body, cta_label) as (
  values
    ('custom', 'image-text', 1, '/business?type=custom_product#inquiry', 'Custom orders',
      'Need something custom made for your brand?',
      'Tailored banana fiber products for businesses — from packaging to textiles. Work with our team on bespoke development that supports your sustainability goals.',
      'Discuss a custom order')
),
pg as (select id from public.pages where key = 'products'),
inserted as (
  insert into public.page_sections (page_id, key, layout, sort_order, cta_href)
  select pg.id, sec.key, sec.layout, sec.sort_order, sec.cta_href from sec, pg
  on conflict (page_id, key) do nothing
  returning id, key
)
insert into public.page_section_translations (section_id, locale, eyebrow, heading, body, cta_label)
select i.id, 'en', s.eyebrow, s.heading, s.body, s.cta_label
from inserted i join sec s using (key);

-- Contact page copy from the design ----------------------------------------------
update public.page_translations pt
set subtitle = 'Every piece starts as a banana stem a farmer would otherwise burn. Hand-woven and sewn by artisans in Rwanda, and fully biodegradable at the end of its life.'
from public.pages p
where p.id = pt.page_id and p.key = 'contact' and pt.locale = 'en'
  and pt.subtitle = 'Questions about products, orders or partnerships? Send us a message and our team will respond.';

-- Delivery policy shown in the shop, product and contact value strips ---------------
update public.site_settings_translations
set delivery_note = 'Delivery for free in Kigali only from Monday to Friday.'
where locale = 'en' and delivery_note is null;

-- Footer: the design's Company and Contact columns ---------------------------------
-- Remove the default "News" link from Company and the default extra links under
-- Contact, but only while those menus are exactly as first installed.
do $$
declare
  untouched boolean;
begin
  select count(*) = 4 and bool_and(n.href in ('/contact', '/visit', '/faq', '/gallery'))
  into untouched
  from public.navigation_items n
  where n.menu = 'footer-support';
  if untouched then
    delete from public.navigation_items where menu = 'footer-support';
  end if;

  select count(*) = 5 and bool_and(n.href in ('/about', '/process', '/sustainability', '/careers', '/news'))
  into untouched
  from public.navigation_items n
  where n.menu = 'footer-company';
  if untouched then
    delete from public.navigation_items where menu = 'footer-company' and href = '/news';
  end if;
end;
$$;
