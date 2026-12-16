-- =============================================================================
-- RE-BANATEX — Product catalogue
-- =============================================================================

create table public.product_categories (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  parent_id     uuid references public.product_categories (id) on delete set null,
  image_path    text,
  sort_order    integer not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint product_categories_not_own_parent check (parent_id is null or parent_id <> id)
);
create index product_categories_parent_idx on public.product_categories (parent_id);
create trigger product_categories_updated_at before update on public.product_categories
  for each row execute function public.set_updated_at();

create table public.product_category_translations (
  category_id      uuid not null references public.product_categories (id) on delete cascade,
  locale           text not null references public.languages (code) on update cascade on delete cascade,
  name             text not null check (char_length(name) between 1 and 120),
  description      text,
  meta_title       text check (char_length(meta_title) <= 70),
  meta_description text check (char_length(meta_description) <= 170),
  updated_at       timestamptz not null default now(),
  primary key (category_id, locale)
);
create trigger product_category_translations_updated_at before update on public.product_category_translations
  for each row execute function public.set_updated_at();

create type public.product_price_type as enum ('fixed', 'from', 'on_request');
create type public.product_availability as enum ('in_stock', 'made_to_order', 'limited', 'out_of_stock');

create table public.products (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sku                 text unique check (sku is null or sku ~ '^[A-Za-z0-9._-]{2,40}$'),
  category_id         uuid references public.product_categories (id) on delete set null,
  status              public.publication_status not null default 'draft',
  price_type          public.product_price_type not null default 'on_request',
  price               numeric(12, 2) check (price is null or price >= 0),
  currency            char(3) not null default 'RWF' check (currency ~ '^[A-Z]{3}$'),
  unit                text check (char_length(unit) <= 30),
  min_order_quantity  integer check (min_order_quantity is null or min_order_quantity > 0),
  availability        public.product_availability not null default 'made_to_order',
  lead_time_days      integer check (lead_time_days is null or lead_time_days >= 0),
  is_featured         boolean not null default false,
  sort_order          integer not null default 0,
  published_at        timestamptz,
  created_by          uuid references public.profiles (id) on delete set null,
  updated_by          uuid references public.profiles (id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint products_price_required check (price_type = 'on_request' or price is not null)
);
create index products_status_idx on public.products (status, sort_order);
create index products_category_idx on public.products (category_id) where status = 'published';
create index products_featured_idx on public.products (is_featured) where is_featured and status = 'published';
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- Stamp published_at the first time a product is published.
create or replace function public.stamp_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;
create trigger products_stamp_published_at before insert or update of status on public.products
  for each row execute function public.stamp_published_at();
create trigger posts_stamp_published_at before insert or update of status on public.posts
  for each row execute function public.stamp_published_at();

create table public.product_translations (
  product_id         uuid not null references public.products (id) on delete cascade,
  locale             text not null references public.languages (code) on update cascade on delete cascade,
  name               text not null check (char_length(name) between 1 and 160),
  short_description  text check (char_length(short_description) <= 300),
  description        text,
  material           text check (char_length(material) <= 300),
  care_instructions  text,
  meta_title         text check (char_length(meta_title) <= 70),
  meta_description   text check (char_length(meta_description) <= 170),
  search_vector      tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(short_description, '') || ' ' || coalesce(material, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(description, '')), 'C')
  ) stored,
  updated_at         timestamptz not null default now(),
  primary key (product_id, locale)
);
create index product_translations_search_idx on public.product_translations using gin (search_vector);
create index product_translations_name_trgm_idx on public.product_translations using gin (name extensions.gin_trgm_ops);
create trigger product_translations_updated_at before update on public.product_translations
  for each row execute function public.set_updated_at();

create table public.product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  storage_path  text not null,
  alt_text      text check (char_length(alt_text) <= 200),
  width         integer check (width > 0),
  height        integer check (height > 0),
  is_primary    boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  unique (product_id, storage_path)
);
create index product_images_product_idx on public.product_images (product_id, sort_order);
create unique index product_images_single_primary on public.product_images (product_id) where is_primary;

create table public.product_specifications (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index product_specifications_product_idx on public.product_specifications (product_id, sort_order);

create table public.product_specification_translations (
  specification_id uuid not null references public.product_specifications (id) on delete cascade,
  locale           text not null references public.languages (code) on update cascade on delete cascade,
  label            text not null check (char_length(label) between 1 and 80),
  value            text not null check (char_length(value) between 1 and 300),
  primary key (specification_id, locale)
);

-- -----------------------------------------------------------------------------
-- Catalogue listing with search, filters, sorting, pagination and locale
-- fallback. SECURITY INVOKER: callers only ever see rows RLS lets them see.
-- -----------------------------------------------------------------------------
create or replace function public.list_products(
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
  )
  select
    f.id, f.slug, f.name, f.short_description, f.material, f.price_type, f.price,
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
