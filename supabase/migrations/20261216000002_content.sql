-- =============================================================================
-- RE-BANATEX — Website content (CMS)
-- Every user-facing text lives in a *_translations table keyed by
-- (parent_id, locale). Non-translatable attributes stay on the parent row.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Site settings: a single row of company-wide contact & brand settings.
-- -----------------------------------------------------------------------------
create table public.site_settings (
  id                   boolean primary key default true check (id),
  company_name         text not null default 'RE-BANATEX',
  legal_name           text,
  contact_email        text,
  sales_email          text,
  careers_email        text,
  phone                text,
  whatsapp_number      text check (whatsapp_number is null or whatsapp_number ~ '^\+?[0-9]{8,15}$'),
  street_address       text,
  city                 text,
  country              text default 'Rwanda',
  latitude             numeric(9, 6) check (latitude between -90 and 90),
  longitude            numeric(9, 6) check (longitude between -180 and 180),
  map_embed_url        text check (map_embed_url is null or map_embed_url ~ '^https://(www\.)?google\.com/maps/embed'),
  facebook_url         text,
  instagram_url        text,
  linkedin_url         text,
  x_url                text,
  youtube_url          text,
  tiktok_url           text,
  logo_path            text,
  default_og_image_path text,
  notification_emails  text[] not null default '{}',
  updated_by           uuid references public.profiles (id) on delete set null,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

create table public.site_settings_translations (
  settings_id    boolean not null default true references public.site_settings (id) on delete cascade,
  locale         text not null references public.languages (code) on update cascade on delete cascade,
  tagline        text,
  footer_about   text,
  opening_hours  text,
  address_note   text,
  updated_at     timestamptz not null default now(),
  primary key (settings_id, locale)
);
create trigger site_settings_translations_updated_at before update on public.site_settings_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Pages & sections. Routes are defined in code; each route has a page row
-- holding its hero and SEO content, plus ordered, editable sections.
-- -----------------------------------------------------------------------------
create table public.pages (
  id               uuid primary key default gen_random_uuid(),
  key              text not null unique check (key ~ '^[a-z0-9-]+$'),
  hero_image_path  text,
  og_image_path    text,
  is_published     boolean not null default true,
  updated_by       uuid references public.profiles (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create trigger pages_updated_at before update on public.pages
  for each row execute function public.set_updated_at();

create table public.page_translations (
  page_id          uuid not null references public.pages (id) on delete cascade,
  locale           text not null references public.languages (code) on update cascade on delete cascade,
  title            text not null check (char_length(title) <= 200),
  eyebrow          text check (char_length(eyebrow) <= 80),
  subtitle         text check (char_length(subtitle) <= 600),
  body             text,
  meta_title       text check (char_length(meta_title) <= 70),
  meta_description text check (char_length(meta_description) <= 170),
  updated_at       timestamptz not null default now(),
  primary key (page_id, locale)
);
create trigger page_translations_updated_at before update on public.page_translations
  for each row execute function public.set_updated_at();

create table public.page_sections (
  id            uuid primary key default gen_random_uuid(),
  page_id       uuid not null references public.pages (id) on delete cascade,
  key           text not null check (key ~ '^[a-z0-9-]+$'),
  layout        text not null default 'text-image'
                check (layout in ('text-image', 'image-text', 'text', 'quote', 'cta', 'feature')),
  image_path    text,
  cta_href      text,
  sort_order    integer not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (page_id, key)
);
create index page_sections_page_idx on public.page_sections (page_id, sort_order);
create trigger page_sections_updated_at before update on public.page_sections
  for each row execute function public.set_updated_at();

create table public.page_section_translations (
  section_id  uuid not null references public.page_sections (id) on delete cascade,
  locale      text not null references public.languages (code) on update cascade on delete cascade,
  eyebrow     text check (char_length(eyebrow) <= 80),
  heading     text check (char_length(heading) <= 200),
  body        text,
  cta_label   text check (char_length(cta_label) <= 60),
  image_alt   text check (char_length(image_alt) <= 200),
  updated_at  timestamptz not null default now(),
  primary key (section_id, locale)
);
create trigger page_section_translations_updated_at before update on public.page_section_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Navigation (header + footer menus)
-- -----------------------------------------------------------------------------
create table public.navigation_items (
  id           uuid primary key default gen_random_uuid(),
  menu         text not null check (menu in ('header', 'footer-company', 'footer-products', 'footer-support', 'legal')),
  parent_id    uuid references public.navigation_items (id) on delete cascade,
  href         text not null check (href ~ '^(/|https?://|mailto:|tel:)'),
  is_external  boolean generated always as (href ~ '^(https?://|mailto:|tel:)') stored,
  sort_order   integer not null default 0,
  is_visible   boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index navigation_items_menu_idx on public.navigation_items (menu, sort_order);
create trigger navigation_items_updated_at before update on public.navigation_items
  for each row execute function public.set_updated_at();

create table public.navigation_item_translations (
  item_id    uuid not null references public.navigation_items (id) on delete cascade,
  locale     text not null references public.languages (code) on update cascade on delete cascade,
  label      text not null check (char_length(label) between 1 and 60),
  updated_at timestamptz not null default now(),
  primary key (item_id, locale)
);
create trigger navigation_item_translations_updated_at before update on public.navigation_item_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Team members
-- -----------------------------------------------------------------------------
create table public.team_members (
  id            uuid primary key default gen_random_uuid(),
  full_name     text not null check (char_length(full_name) between 1 and 120),
  photo_path    text,
  linkedin_url  text,
  sort_order    integer not null default 0,
  is_published  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger team_members_updated_at before update on public.team_members
  for each row execute function public.set_updated_at();

create table public.team_member_translations (
  team_member_id uuid not null references public.team_members (id) on delete cascade,
  locale         text not null references public.languages (code) on update cascade on delete cascade,
  role_title     text not null check (char_length(role_title) <= 120),
  bio            text,
  updated_at     timestamptz not null default now(),
  primary key (team_member_id, locale)
);
create trigger team_member_translations_updated_at before update on public.team_member_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Company values
-- -----------------------------------------------------------------------------
create table public.company_values (
  id            uuid primary key default gen_random_uuid(),
  icon          text not null default 'leaf' check (icon ~ '^[a-z0-9-]+$'),
  sort_order    integer not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger company_values_updated_at before update on public.company_values
  for each row execute function public.set_updated_at();

create table public.company_value_translations (
  value_id     uuid not null references public.company_values (id) on delete cascade,
  locale       text not null references public.languages (code) on update cascade on delete cascade,
  title        text not null check (char_length(title) <= 120),
  description  text,
  updated_at   timestamptz not null default now(),
  primary key (value_id, locale)
);
create trigger company_value_translations_updated_at before update on public.company_value_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Milestones (only verified milestones may be published)
-- -----------------------------------------------------------------------------
create table public.milestones (
  id            uuid primary key default gen_random_uuid(),
  year          integer not null check (year between 1990 and 2100),
  month         integer check (month between 1 and 12),
  image_path    text,
  is_verified   boolean not null default false,
  is_published  boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint milestones_publish_requires_verification check (not is_published or is_verified)
);
create index milestones_year_idx on public.milestones (year, month);
create trigger milestones_updated_at before update on public.milestones
  for each row execute function public.set_updated_at();

create table public.milestone_translations (
  milestone_id uuid not null references public.milestones (id) on delete cascade,
  locale       text not null references public.languages (code) on update cascade on delete cascade,
  title        text not null check (char_length(title) <= 160),
  description  text,
  updated_at   timestamptz not null default now(),
  primary key (milestone_id, locale)
);
create trigger milestone_translations_updated_at before update on public.milestone_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Manufacturing process steps
-- -----------------------------------------------------------------------------
create table public.process_steps (
  id            uuid primary key default gen_random_uuid(),
  step_number   integer not null check (step_number between 1 and 50),
  icon          text not null default 'circle' check (icon ~ '^[a-z0-9-]+$'),
  image_path    text,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index process_steps_number_key on public.process_steps (step_number);
create trigger process_steps_updated_at before update on public.process_steps
  for each row execute function public.set_updated_at();

create table public.process_step_translations (
  step_id      uuid not null references public.process_steps (id) on delete cascade,
  locale       text not null references public.languages (code) on update cascade on delete cascade,
  title        text not null check (char_length(title) <= 120),
  summary      text check (char_length(summary) <= 300),
  description  text,
  image_alt    text check (char_length(image_alt) <= 200),
  updated_at   timestamptz not null default now(),
  primary key (step_id, locale)
);
create trigger process_step_translations_updated_at before update on public.process_step_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Impact metrics: publishable only once verified by RE-BANATEX.
-- -----------------------------------------------------------------------------
create table public.impact_metrics (
  id            uuid primary key default gen_random_uuid(),
  value         numeric(14, 2) not null,
  unit          text check (char_length(unit) <= 20),
  icon          text not null default 'leaf' check (icon ~ '^[a-z0-9-]+$'),
  source        text check (char_length(source) <= 300),
  as_of_date    date,
  is_verified   boolean not null default false,
  verified_by   uuid references public.profiles (id) on delete set null,
  verified_at   timestamptz,
  is_published  boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint impact_metrics_publish_requires_verification check (not is_published or is_verified)
);
create trigger impact_metrics_updated_at before update on public.impact_metrics
  for each row execute function public.set_updated_at();

create table public.impact_metric_translations (
  metric_id    uuid not null references public.impact_metrics (id) on delete cascade,
  locale       text not null references public.languages (code) on update cascade on delete cascade,
  label        text not null check (char_length(label) <= 120),
  description  text check (char_length(description) <= 400),
  updated_at   timestamptz not null default now(),
  primary key (metric_id, locale)
);
create trigger impact_metric_translations_updated_at before update on public.impact_metric_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Business solutions (wholesale, custom development, fabric supply …)
-- -----------------------------------------------------------------------------
create table public.business_services (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  icon          text not null default 'briefcase' check (icon ~ '^[a-z0-9-]+$'),
  image_path    text,
  inquiry_type  text not null default 'general'
                check (inquiry_type in ('wholesale', 'bulk_order', 'custom_product', 'fabric_supply', 'partnership', 'general')),
  sort_order    integer not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger business_services_updated_at before update on public.business_services
  for each row execute function public.set_updated_at();

create table public.business_service_translations (
  service_id   uuid not null references public.business_services (id) on delete cascade,
  locale       text not null references public.languages (code) on update cascade on delete cascade,
  title        text not null check (char_length(title) <= 120),
  summary      text check (char_length(summary) <= 300),
  description  text,
  updated_at   timestamptz not null default now(),
  primary key (service_id, locale)
);
create trigger business_service_translations_updated_at before update on public.business_service_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- FAQs
-- -----------------------------------------------------------------------------
create table public.faqs (
  id            uuid primary key default gen_random_uuid(),
  category      text not null default 'general'
                check (category in ('general', 'products', 'orders', 'business', 'visits', 'careers', 'sustainability')),
  sort_order    integer not null default 0,
  is_published  boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index faqs_category_idx on public.faqs (category, sort_order);
create trigger faqs_updated_at before update on public.faqs
  for each row execute function public.set_updated_at();

create table public.faq_translations (
  faq_id     uuid not null references public.faqs (id) on delete cascade,
  locale     text not null references public.languages (code) on update cascade on delete cascade,
  question   text not null check (char_length(question) <= 300),
  answer     text not null,
  updated_at timestamptz not null default now(),
  primary key (faq_id, locale)
);
create trigger faq_translations_updated_at before update on public.faq_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Testimonials: publishable only with documented consent of the author.
-- -----------------------------------------------------------------------------
create table public.testimonials (
  id                uuid primary key default gen_random_uuid(),
  author_name       text not null check (char_length(author_name) <= 120),
  author_title      text check (char_length(author_title) <= 120),
  organization      text check (char_length(organization) <= 160),
  photo_path        text,
  consent_confirmed boolean not null default false,
  is_published      boolean not null default false,
  sort_order        integer not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint testimonials_publish_requires_consent check (not is_published or consent_confirmed)
);
create trigger testimonials_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();

create table public.testimonial_translations (
  testimonial_id uuid not null references public.testimonials (id) on delete cascade,
  locale         text not null references public.languages (code) on update cascade on delete cascade,
  quote          text not null check (char_length(quote) <= 1200),
  updated_at     timestamptz not null default now(),
  primary key (testimonial_id, locale)
);
create trigger testimonial_translations_updated_at before update on public.testimonial_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Partners, certifications and awards (verified before publication)
-- -----------------------------------------------------------------------------
create table public.partners (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) <= 160),
  kind          text not null default 'partner' check (kind in ('partner', 'certification', 'award', 'membership', 'client')),
  logo_path     text,
  website_url   text check (website_url is null or website_url ~ '^https?://'),
  year          integer check (year between 1990 and 2100),
  is_verified   boolean not null default false,
  is_published  boolean not null default false,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint partners_publish_requires_verification check (not is_published or is_verified)
);
create index partners_kind_idx on public.partners (kind, sort_order);
create trigger partners_updated_at before update on public.partners
  for each row execute function public.set_updated_at();

create table public.partner_translations (
  partner_id   uuid not null references public.partners (id) on delete cascade,
  locale       text not null references public.languages (code) on update cascade on delete cascade,
  description  text check (char_length(description) <= 600),
  updated_at   timestamptz not null default now(),
  primary key (partner_id, locale)
);
create trigger partner_translations_updated_at before update on public.partner_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Gallery
-- -----------------------------------------------------------------------------
create type public.gallery_category as enum (
  'production', 'raw_materials', 'manufacturing', 'products', 'events', 'community'
);

create table public.gallery_items (
  id            uuid primary key default gen_random_uuid(),
  category      public.gallery_category not null,
  image_path    text not null,
  width         integer check (width > 0),
  height        integer check (height > 0),
  taken_on      date,
  is_featured   boolean not null default false,
  is_published  boolean not null default true,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index gallery_items_category_idx on public.gallery_items (category, sort_order);
create index gallery_items_featured_idx on public.gallery_items (is_featured) where is_featured;
create trigger gallery_items_updated_at before update on public.gallery_items
  for each row execute function public.set_updated_at();

create table public.gallery_item_translations (
  item_id    uuid not null references public.gallery_items (id) on delete cascade,
  locale     text not null references public.languages (code) on update cascade on delete cascade,
  alt_text   text not null check (char_length(alt_text) between 1 and 200),
  caption    text check (char_length(caption) <= 400),
  updated_at timestamptz not null default now(),
  primary key (item_id, locale)
);
create trigger gallery_item_translations_updated_at before update on public.gallery_item_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- News & company updates
-- -----------------------------------------------------------------------------
create type public.publication_status as enum ('draft', 'published', 'archived');

create table public.posts (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  cover_image_path text,
  status           public.publication_status not null default 'draft',
  published_at     timestamptz,
  author_id        uuid references public.profiles (id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint posts_published_at_required check (status <> 'published' or published_at is not null)
);
create index posts_status_published_idx on public.posts (status, published_at desc);
create trigger posts_updated_at before update on public.posts
  for each row execute function public.set_updated_at();

create table public.post_translations (
  post_id          uuid not null references public.posts (id) on delete cascade,
  locale           text not null references public.languages (code) on update cascade on delete cascade,
  title            text not null check (char_length(title) <= 200),
  excerpt          text check (char_length(excerpt) <= 400),
  body             text not null,
  cover_image_alt  text check (char_length(cover_image_alt) <= 200),
  meta_title       text check (char_length(meta_title) <= 70),
  meta_description text check (char_length(meta_description) <= 170),
  updated_at       timestamptz not null default now(),
  primary key (post_id, locale)
);
create trigger post_translations_updated_at before update on public.post_translations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Media library: metadata for every file uploaded through the dashboard.
-- -----------------------------------------------------------------------------
create table public.media_assets (
  id           uuid primary key default gen_random_uuid(),
  bucket       text not null,
  path         text not null,
  file_name    text not null,
  mime_type    text not null,
  size_bytes   bigint not null check (size_bytes > 0),
  width        integer,
  height       integer,
  alt_text     text check (char_length(alt_text) <= 200),
  uploaded_by  uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  unique (bucket, path)
);
create index media_assets_created_idx on public.media_assets (created_at desc);
