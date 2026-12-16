-- =============================================================================
-- RE-BANATEX — Row Level Security
--
-- Principles
--   * RLS is enabled on every table in the public schema.
--   * Visitors (anon) can only READ published, public content.
--   * Visitors cannot read or write business records (inquiries, messages,
--     tours, applications). Public forms are handled by the server, which
--     validates, rate-limits and inserts with the service role.
--   * Staff permissions are role based (see public.has_role and helpers).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Helper for the many "parent is published" translation policies
-- -----------------------------------------------------------------------------

-- languages -------------------------------------------------------------------
alter table public.languages enable row level security;
create policy "languages: anyone reads" on public.languages
  for select to anon, authenticated using (true);
create policy "languages: admins manage" on public.languages
  for all to authenticated
  using (public.can_manage_operations()) with check (public.can_manage_operations());

-- profiles --------------------------------------------------------------------
alter table public.profiles enable row level security;
create policy "profiles: read own or as staff" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.is_staff());
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "profiles: super admins manage" on public.profiles
  for update to authenticated
  using (public.is_super_admin()) with check (public.is_super_admin());
-- Users may only change their own name and avatar; activation is super-admin only.
revoke update on public.profiles from authenticated;
grant update (full_name, avatar_path, last_seen_at) on public.profiles to authenticated;
create or replace function public.profiles_guard_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (new.is_active is distinct from old.is_active or new.email is distinct from old.email)
     and not public.is_super_admin()
     and (select auth.role()) <> 'service_role' then
    raise exception 'Not allowed to change account status or email' using errcode = 'insufficient_privilege';
  end if;
  return new;
end;
$$;
create trigger profiles_guard_columns before update on public.profiles
  for each row execute function public.profiles_guard_columns();
grant update (is_active) on public.profiles to authenticated;

-- user_roles ------------------------------------------------------------------
alter table public.user_roles enable row level security;
create policy "user_roles: read own or as super admin" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_super_admin());
create policy "user_roles: super admins insert" on public.user_roles
  for insert to authenticated with check (public.is_super_admin());
create policy "user_roles: super admins delete" on public.user_roles
  for delete to authenticated using (public.is_super_admin());

-- activity_log ----------------------------------------------------------------
alter table public.activity_log enable row level security;
create policy "activity_log: staff read" on public.activity_log
  for select to authenticated using (public.is_staff());
create policy "activity_log: staff append own entries" on public.activity_log
  for insert to authenticated
  with check (public.is_staff() and actor_id = (select auth.uid()));

-- site settings ---------------------------------------------------------------
alter table public.site_settings enable row level security;
create policy "site_settings: anyone reads" on public.site_settings
  for select to anon, authenticated using (true);
create policy "site_settings: admins update" on public.site_settings
  for update to authenticated
  using (public.can_manage_operations()) with check (public.can_manage_operations());
-- notification recipients are internal: hide that column from visitors.
revoke select on public.site_settings from anon;
grant select (id, company_name, legal_name, contact_email, sales_email, careers_email, phone,
  whatsapp_number, street_address, city, country, latitude, longitude, map_embed_url,
  facebook_url, instagram_url, linkedin_url, x_url, youtube_url, tiktok_url, logo_path,
  default_og_image_path, updated_at) on public.site_settings to anon;

alter table public.site_settings_translations enable row level security;
create policy "site_settings_translations: anyone reads" on public.site_settings_translations
  for select to anon, authenticated using (true);
create policy "site_settings_translations: admins manage" on public.site_settings_translations
  for all to authenticated
  using (public.can_manage_operations()) with check (public.can_manage_operations());

-- pages -----------------------------------------------------------------------
alter table public.pages enable row level security;
create policy "pages: read published" on public.pages
  for select to anon, authenticated using (is_published or public.can_manage_content());
create policy "pages: content managers write" on public.pages
  for all to authenticated
  using (public.can_manage_content()) with check (public.can_manage_content());

alter table public.page_translations enable row level security;
create policy "page_translations: read published" on public.page_translations
  for select to anon, authenticated
  using (exists (select 1 from public.pages p where p.id = page_id and p.is_published)
         or public.can_manage_content());
create policy "page_translations: content managers write" on public.page_translations
  for all to authenticated
  using (public.can_manage_content()) with check (public.can_manage_content());

alter table public.page_sections enable row level security;
create policy "page_sections: read published" on public.page_sections
  for select to anon, authenticated
  using ((is_published and exists (select 1 from public.pages p where p.id = page_id and p.is_published))
         or public.can_manage_content());
create policy "page_sections: content managers write" on public.page_sections
  for all to authenticated
  using (public.can_manage_content()) with check (public.can_manage_content());

alter table public.page_section_translations enable row level security;
create policy "page_section_translations: read published" on public.page_section_translations
  for select to anon, authenticated
  using (exists (select 1 from public.page_sections s where s.id = section_id and s.is_published)
         or public.can_manage_content());
create policy "page_section_translations: content managers write" on public.page_section_translations
  for all to authenticated
  using (public.can_manage_content()) with check (public.can_manage_content());

-- navigation (managed by admins) ---------------------------------------------
alter table public.navigation_items enable row level security;
create policy "navigation_items: read visible" on public.navigation_items
  for select to anon, authenticated using (is_visible or public.can_manage_operations());
create policy "navigation_items: admins write" on public.navigation_items
  for all to authenticated
  using (public.can_manage_operations()) with check (public.can_manage_operations());

alter table public.navigation_item_translations enable row level security;
create policy "navigation_item_translations: read visible" on public.navigation_item_translations
  for select to anon, authenticated
  using (exists (select 1 from public.navigation_items n where n.id = item_id and n.is_visible)
         or public.can_manage_operations());
create policy "navigation_item_translations: admins write" on public.navigation_item_translations
  for all to authenticated
  using (public.can_manage_operations()) with check (public.can_manage_operations());

-- -----------------------------------------------------------------------------
-- Simple publishable content collections: same policy shape for each pair of
-- (parent, translations). Generated here to keep them identical.
-- -----------------------------------------------------------------------------
do $$
declare
  rec record;
begin
  for rec in
    select * from (values
      ('team_members',      'team_member_translations',      'team_member_id', 'is_published'),
      ('company_values',    'company_value_translations',    'value_id',       'is_published'),
      ('milestones',        'milestone_translations',        'milestone_id',   'is_published'),
      ('process_steps',     'process_step_translations',     'step_id',        'is_published'),
      ('impact_metrics',    'impact_metric_translations',    'metric_id',      'is_published'),
      ('business_services', 'business_service_translations', 'service_id',     'is_published'),
      ('faqs',              'faq_translations',              'faq_id',         'is_published'),
      ('testimonials',      'testimonial_translations',      'testimonial_id', 'is_published'),
      ('partners',          'partner_translations',          'partner_id',     'is_published'),
      ('gallery_items',     'gallery_item_translations',     'item_id',        'is_published'),
      ('product_categories','product_category_translations', 'category_id',    'is_published'),
      ('posts',             'post_translations',             'post_id',        $q$status = 'published'$q$)
    ) as t(parent, child, fk, visible)
  loop
    execute format('alter table public.%I enable row level security', rec.parent);
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using ((%s) or public.can_manage_content())',
      rec.parent || ': read published', rec.parent, rec.visible);
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.can_manage_content()) with check (public.can_manage_content())',
      rec.parent || ': content managers write', rec.parent);

    execute format('alter table public.%I enable row level security', rec.child);
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (exists (select 1 from public.%I p where p.id = %I.%I and (%s)) or public.can_manage_content())',
      rec.child || ': read published', rec.child, rec.parent, rec.child, rec.fk,
      regexp_replace(rec.visible, '^(is_published|status)', 'p.\1'));
    execute format(
      'create policy %I on public.%I for all to authenticated using (public.can_manage_content()) with check (public.can_manage_content())',
      rec.child || ': content managers write', rec.child);
  end loop;
end;
$$;

-- media library ---------------------------------------------------------------
alter table public.media_assets enable row level security;
create policy "media_assets: staff read" on public.media_assets
  for select to authenticated using (public.is_staff());
create policy "media_assets: content managers write" on public.media_assets
  for all to authenticated
  using (public.can_manage_content()) with check (public.can_manage_content());

-- -----------------------------------------------------------------------------
-- Products
-- -----------------------------------------------------------------------------
alter table public.products enable row level security;
create policy "products: read published" on public.products
  for select to anon, authenticated using (status = 'published' or public.can_manage_content());
create policy "products: content managers write" on public.products
  for all to authenticated
  using (public.can_manage_content()) with check (public.can_manage_content());
-- Operations staff need product names when reading inquiries.
create policy "products: operations read" on public.products
  for select to authenticated using (public.can_manage_operations());

alter table public.product_translations enable row level security;
create policy "product_translations: read published" on public.product_translations
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published')
         or public.can_manage_content() or public.can_manage_operations());
create policy "product_translations: content managers write" on public.product_translations
  for all to authenticated
  using (public.can_manage_content()) with check (public.can_manage_content());

alter table public.product_images enable row level security;
create policy "product_images: read published" on public.product_images
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published')
         or public.can_manage_content());
create policy "product_images: content managers write" on public.product_images
  for all to authenticated
  using (public.can_manage_content()) with check (public.can_manage_content());

alter table public.product_specifications enable row level security;
create policy "product_specifications: read published" on public.product_specifications
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published')
         or public.can_manage_content());
create policy "product_specifications: content managers write" on public.product_specifications
  for all to authenticated
  using (public.can_manage_content()) with check (public.can_manage_content());

alter table public.product_specification_translations enable row level security;
create policy "product_specification_translations: read published" on public.product_specification_translations
  for select to anon, authenticated
  using (exists (
           select 1 from public.product_specifications s
           join public.products p on p.id = s.product_id
           where s.id = specification_id and p.status = 'published')
         or public.can_manage_content());
create policy "product_specification_translations: content managers write" on public.product_specification_translations
  for all to authenticated
  using (public.can_manage_content()) with check (public.can_manage_content());

-- -----------------------------------------------------------------------------
-- Business records: no anonymous access whatsoever.
-- -----------------------------------------------------------------------------
revoke all on public.inquiries, public.inquiry_items, public.inquiry_notes, public.inquiry_follow_ups,
              public.contact_messages, public.tour_requests, public.job_applications,
              public.job_application_files, public.rate_limits, public.activity_log,
              public.media_assets, public.user_roles, public.profiles
  from anon;

alter table public.inquiries enable row level security;
create policy "inquiries: operations read" on public.inquiries
  for select to authenticated using (public.can_manage_operations());
create policy "inquiries: operations update" on public.inquiries
  for update to authenticated
  using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "inquiries: admins delete" on public.inquiries
  for delete to authenticated using (public.has_role(array['admin']::public.app_role[]));

alter table public.inquiry_items enable row level security;
create policy "inquiry_items: operations read" on public.inquiry_items
  for select to authenticated using (public.can_manage_operations());

alter table public.inquiry_notes enable row level security;
create policy "inquiry_notes: operations read" on public.inquiry_notes
  for select to authenticated using (public.can_manage_operations());
create policy "inquiry_notes: operations add own" on public.inquiry_notes
  for insert to authenticated
  with check (public.can_manage_operations() and author_id = (select auth.uid()));
create policy "inquiry_notes: authors delete own" on public.inquiry_notes
  for delete to authenticated
  using (public.can_manage_operations() and author_id = (select auth.uid()));

alter table public.inquiry_follow_ups enable row level security;
create policy "inquiry_follow_ups: operations manage" on public.inquiry_follow_ups
  for all to authenticated
  using (public.can_manage_operations()) with check (public.can_manage_operations());

alter table public.contact_messages enable row level security;
create policy "contact_messages: operations read" on public.contact_messages
  for select to authenticated using (public.can_manage_operations());
create policy "contact_messages: operations update" on public.contact_messages
  for update to authenticated
  using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "contact_messages: operations delete" on public.contact_messages
  for delete to authenticated using (public.can_manage_operations());

alter table public.tour_requests enable row level security;
create policy "tour_requests: operations read" on public.tour_requests
  for select to authenticated using (public.can_manage_operations());
create policy "tour_requests: operations update" on public.tour_requests
  for update to authenticated
  using (public.can_manage_operations()) with check (public.can_manage_operations());
create policy "tour_requests: operations delete" on public.tour_requests
  for delete to authenticated using (public.can_manage_operations());

-- Recruitment -----------------------------------------------------------------
alter table public.job_openings enable row level security;
create policy "job_openings: read open" on public.job_openings
  for select to anon, authenticated using (status = 'open' or public.can_manage_recruitment());
create policy "job_openings: recruiters write" on public.job_openings
  for all to authenticated
  using (public.can_manage_recruitment()) with check (public.can_manage_recruitment());

alter table public.job_opening_translations enable row level security;
create policy "job_opening_translations: read open" on public.job_opening_translations
  for select to anon, authenticated
  using (exists (select 1 from public.job_openings j where j.id = job_opening_id and j.status = 'open')
         or public.can_manage_recruitment());
create policy "job_opening_translations: recruiters write" on public.job_opening_translations
  for all to authenticated
  using (public.can_manage_recruitment()) with check (public.can_manage_recruitment());

alter table public.job_applications enable row level security;
create policy "job_applications: recruiters read" on public.job_applications
  for select to authenticated using (public.can_manage_recruitment());
create policy "job_applications: recruiters update" on public.job_applications
  for update to authenticated
  using (public.can_manage_recruitment()) with check (public.can_manage_recruitment());
create policy "job_applications: recruiters delete" on public.job_applications
  for delete to authenticated using (public.can_manage_recruitment());

alter table public.job_application_files enable row level security;
create policy "job_application_files: recruiters read" on public.job_application_files
  for select to authenticated using (public.can_manage_recruitment());

-- Rate limits: service role only (no policies => no access for anon/authenticated).
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from authenticated;

-- Functions exposed to the API -------------------------------------------------
revoke execute on function public.dashboard_summary() from anon, public;
grant execute on function public.dashboard_summary() to authenticated;
revoke execute on function public.next_reference(text, regclass) from anon, authenticated, public;
revoke execute on function public.handle_new_user() from anon, authenticated, public;
revoke execute on function public.protect_last_super_admin() from anon, authenticated, public;
grant execute on function public.next_reference(text, regclass) to service_role;
