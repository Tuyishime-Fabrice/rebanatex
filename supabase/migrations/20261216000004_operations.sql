-- =============================================================================
-- RE-BANATEX — Business operations: inquiries, contact, visits, recruitment
-- Public submissions are written by the server (after validation, spam checks
-- and rate limiting) — anonymous clients have no direct access to these tables.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Inquiries & quotations
-- -----------------------------------------------------------------------------
create type public.inquiry_type as enum (
  'product', 'quotation', 'wholesale', 'bulk_order', 'custom_product',
  'fabric_supply', 'partnership', 'general'
);
create type public.inquiry_status as enum (
  'new', 'contacted', 'in_progress', 'quoted', 'completed', 'closed'
);
create type public.contact_channel as enum ('email', 'phone', 'whatsapp');

create table public.inquiries (
  id                 uuid primary key default gen_random_uuid(),
  reference          text not null unique default public.next_reference('RBX', 'public.inquiry_reference_seq'),
  type               public.inquiry_type not null,
  status             public.inquiry_status not null default 'new',
  full_name          text not null check (char_length(full_name) between 2 and 120),
  company_name       text check (char_length(company_name) <= 160),
  job_title          text check (char_length(job_title) <= 120),
  email              text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  phone              text check (phone ~ '^\+?[0-9 ()-]{7,20}$'),
  country            text check (char_length(country) <= 80),
  city               text check (char_length(city) <= 80),
  message            text not null check (char_length(message) between 10 and 5000),
  quantity_estimate  text check (char_length(quantity_estimate) <= 120),
  budget_range       text check (char_length(budget_range) <= 120),
  timeline           text check (char_length(timeline) <= 120),
  preferred_contact  public.contact_channel not null default 'email',
  product_id         uuid references public.products (id) on delete set null,
  locale             text references public.languages (code) on update cascade on delete set null,
  source_path        text check (char_length(source_path) <= 300),
  consent_given      boolean not null check (consent_given),
  assigned_to        uuid references public.profiles (id) on delete set null,
  last_contacted_at  timestamptz,
  closed_at          timestamptz,
  ip_hash            text,
  user_agent         text check (char_length(user_agent) <= 400),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index inquiries_status_idx on public.inquiries (status, created_at desc);
create index inquiries_type_idx on public.inquiries (type, created_at desc);
create index inquiries_created_idx on public.inquiries (created_at desc);
create index inquiries_email_idx on public.inquiries (lower(email));
create index inquiries_assigned_idx on public.inquiries (assigned_to);
create index inquiries_product_idx on public.inquiries (product_id);
create trigger inquiries_updated_at before update on public.inquiries
  for each row execute function public.set_updated_at();

create or replace function public.inquiries_track_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    if new.status in ('completed', 'closed') then
      new.closed_at := coalesce(new.closed_at, now());
    else
      new.closed_at := null;
    end if;
    if new.status = 'contacted' then
      new.last_contacted_at := now();
    end if;
  end if;
  return new;
end;
$$;
create trigger inquiries_track_status before update of status on public.inquiries
  for each row execute function public.inquiries_track_status();

create table public.inquiry_items (
  id                     uuid primary key default gen_random_uuid(),
  inquiry_id             uuid not null references public.inquiries (id) on delete cascade,
  product_id             uuid references public.products (id) on delete set null,
  product_name_snapshot  text not null check (char_length(product_name_snapshot) <= 160),
  quantity               integer check (quantity is null or quantity > 0),
  unit                   text check (char_length(unit) <= 30),
  notes                  text check (char_length(notes) <= 1000),
  created_at             timestamptz not null default now()
);
create index inquiry_items_inquiry_idx on public.inquiry_items (inquiry_id);
create index inquiry_items_product_idx on public.inquiry_items (product_id);

create table public.inquiry_notes (
  id          uuid primary key default gen_random_uuid(),
  inquiry_id  uuid not null references public.inquiries (id) on delete cascade,
  author_id   uuid references public.profiles (id) on delete set null default auth.uid(),
  body        text not null check (char_length(body) between 1 and 5000),
  created_at  timestamptz not null default now()
);
create index inquiry_notes_inquiry_idx on public.inquiry_notes (inquiry_id, created_at desc);

create table public.inquiry_follow_ups (
  id            uuid primary key default gen_random_uuid(),
  inquiry_id    uuid not null references public.inquiries (id) on delete cascade,
  action        text not null check (char_length(action) between 1 and 500),
  due_on        date,
  completed_at  timestamptz,
  created_by    uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index inquiry_follow_ups_inquiry_idx on public.inquiry_follow_ups (inquiry_id);
create index inquiry_follow_ups_open_idx on public.inquiry_follow_ups (due_on) where completed_at is null;
create trigger inquiry_follow_ups_updated_at before update on public.inquiry_follow_ups
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- General contact messages
-- -----------------------------------------------------------------------------
create type public.message_status as enum ('new', 'read', 'replied', 'archived');

create table public.contact_messages (
  id           uuid primary key default gen_random_uuid(),
  full_name    text not null check (char_length(full_name) between 2 and 120),
  email        text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  phone        text check (phone ~ '^\+?[0-9 ()-]{7,20}$'),
  subject      text not null check (char_length(subject) between 2 and 200),
  message      text not null check (char_length(message) between 10 and 5000),
  status       public.message_status not null default 'new',
  locale       text references public.languages (code) on update cascade on delete set null,
  consent_given boolean not null check (consent_given),
  handled_by   uuid references public.profiles (id) on delete set null,
  replied_at   timestamptz,
  internal_notes text check (char_length(internal_notes) <= 5000),
  ip_hash      text,
  user_agent   text check (char_length(user_agent) <= 400),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index contact_messages_status_idx on public.contact_messages (status, created_at desc);
create trigger contact_messages_updated_at before update on public.contact_messages
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Factory visit / tour requests — always submitted for approval.
-- -----------------------------------------------------------------------------
create type public.tour_status as enum (
  'pending', 'approved', 'rescheduled', 'declined', 'completed', 'cancelled'
);

create table public.tour_requests (
  id                    uuid primary key default gen_random_uuid(),
  reference             text not null unique default public.next_reference('TOUR', 'public.tour_reference_seq'),
  full_name             text not null check (char_length(full_name) between 2 and 120),
  organization          text check (char_length(organization) <= 160),
  visitor_type          text not null default 'individual'
                        check (visitor_type in ('individual', 'school', 'business', 'government', 'ngo', 'media', 'other')),
  email                 text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  phone                 text not null check (phone ~ '^\+?[0-9 ()-]{7,20}$'),
  preferred_date        date not null,
  alternative_date      date,
  preferred_time        text check (preferred_time in ('morning', 'afternoon', 'flexible')),
  visitor_count         integer not null check (visitor_count between 1 and 200),
  purpose               text not null check (char_length(purpose) between 10 and 2000),
  special_requirements  text check (char_length(special_requirements) <= 1000),
  status                public.tour_status not null default 'pending',
  confirmed_start       timestamptz,
  admin_notes           text check (char_length(admin_notes) <= 5000),
  handled_by            uuid references public.profiles (id) on delete set null,
  locale                text references public.languages (code) on update cascade on delete set null,
  consent_given         boolean not null check (consent_given),
  ip_hash               text,
  user_agent            text check (char_length(user_agent) <= 400),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  constraint tour_requests_alternative_differs check (alternative_date is null or alternative_date <> preferred_date),
  constraint tour_requests_confirmation_required check (status not in ('approved', 'rescheduled') or confirmed_start is not null)
);
create index tour_requests_status_idx on public.tour_requests (status, preferred_date);
create trigger tour_requests_updated_at before update on public.tour_requests
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Careers
-- -----------------------------------------------------------------------------
create type public.employment_type as enum (
  'full_time', 'part_time', 'contract', 'internship', 'apprenticeship', 'temporary'
);
create type public.job_status as enum ('draft', 'open', 'closed');

create table public.job_openings (
  id                    uuid primary key default gen_random_uuid(),
  slug                  text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  department            text check (char_length(department) <= 120),
  location              text not null default 'Rwanda' check (char_length(location) <= 120),
  employment_type       public.employment_type not null,
  positions_count       integer not null default 1 check (positions_count > 0),
  application_deadline  date,
  status                public.job_status not null default 'draft',
  published_at          timestamptz,
  closed_at             timestamptz,
  created_by            uuid references public.profiles (id) on delete set null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index job_openings_status_idx on public.job_openings (status, application_deadline);
create trigger job_openings_updated_at before update on public.job_openings
  for each row execute function public.set_updated_at();

create or replace function public.job_openings_track_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'open' and new.published_at is null then
    new.published_at := now();
  end if;
  if new.status = 'closed' then
    new.closed_at := coalesce(new.closed_at, now());
  elsif new.status = 'open' then
    new.closed_at := null;
  end if;
  return new;
end;
$$;
create trigger job_openings_track_status before insert or update of status on public.job_openings
  for each row execute function public.job_openings_track_status();

create table public.job_opening_translations (
  job_opening_id    uuid not null references public.job_openings (id) on delete cascade,
  locale            text not null references public.languages (code) on update cascade on delete cascade,
  title             text not null check (char_length(title) between 2 and 160),
  summary           text check (char_length(summary) <= 400),
  description       text not null,
  responsibilities  text,
  requirements      text,
  benefits          text,
  updated_at        timestamptz not null default now(),
  primary key (job_opening_id, locale)
);
create trigger job_opening_translations_updated_at before update on public.job_opening_translations
  for each row execute function public.set_updated_at();

-- A job accepts applications while open and not past its deadline (Kigali time).
create or replace function public.job_is_accepting(p_job_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.job_openings j
    where j.id = p_job_id
      and j.status = 'open'
      and (j.application_deadline is null
           or j.application_deadline >= (now() at time zone 'Africa/Kigali')::date)
  );
$$;

create type public.application_status as enum (
  'received', 'under_review', 'shortlisted', 'interview', 'offer', 'hired', 'rejected', 'withdrawn'
);

create table public.job_applications (
  id               uuid primary key default gen_random_uuid(),
  reference        text not null unique default public.next_reference('APP', 'public.application_reference_seq'),
  job_opening_id   uuid not null references public.job_openings (id) on delete restrict,
  full_name        text not null check (char_length(full_name) between 2 and 120),
  email            text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  phone            text not null check (phone ~ '^\+?[0-9 ()-]{7,20}$'),
  location         text check (char_length(location) <= 120),
  linkedin_url     text check (linkedin_url is null or linkedin_url ~ '^https://'),
  portfolio_url    text check (portfolio_url is null or portfolio_url ~ '^https://'),
  cover_letter     text check (char_length(cover_letter) <= 8000),
  status           public.application_status not null default 'received',
  reviewer_notes   text check (char_length(reviewer_notes) <= 8000),
  reviewed_by      uuid references public.profiles (id) on delete set null,
  locale           text references public.languages (code) on update cascade on delete set null,
  consent_given    boolean not null check (consent_given),
  ip_hash          text,
  user_agent       text check (char_length(user_agent) <= 400),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index job_applications_job_idx on public.job_applications (job_opening_id, created_at desc);
create index job_applications_status_idx on public.job_applications (status, created_at desc);
create unique index job_applications_one_per_email on public.job_applications (job_opening_id, lower(email))
  where status <> 'withdrawn';
create trigger job_applications_updated_at before update on public.job_applications
  for each row execute function public.set_updated_at();

create or replace function public.job_applications_require_open_job()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not public.job_is_accepting(new.job_opening_id) then
    raise exception 'This position is not accepting applications'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger job_applications_require_open_job before insert on public.job_applications
  for each row execute function public.job_applications_require_open_job();

create table public.job_application_files (
  id              uuid primary key default gen_random_uuid(),
  application_id  uuid not null references public.job_applications (id) on delete cascade,
  kind            text not null check (kind in ('cv', 'cover_letter', 'certificate', 'other')),
  storage_path    text not null unique,
  original_name   text not null check (char_length(original_name) <= 255),
  mime_type       text not null check (mime_type in (
                    'application/pdf',
                    'application/msword',
                    'application/vnd.openxmlformats-officedocument.wordprocessingml.document')),
  size_bytes      bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  created_at      timestamptz not null default now()
);
create index job_application_files_application_idx on public.job_application_files (application_id);

-- -----------------------------------------------------------------------------
-- Rate limiting for public forms (fixed window, keyed by hashed IP + form).
-- Only the server (service role) may call it.
-- -----------------------------------------------------------------------------
create table public.rate_limits (
  key           text primary key,
  window_start  timestamptz not null default now(),
  hits          integer not null default 0
);

create or replace function public.consume_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hits integer;
begin
  insert into public.rate_limits as rl (key, window_start, hits)
  values (p_key, now(), 1)
  on conflict (key) do update
    set hits = case
                 when rl.window_start < now() - make_interval(secs => p_window_seconds) then 1
                 else rl.hits + 1
               end,
        window_start = case
                 when rl.window_start < now() - make_interval(secs => p_window_seconds) then now()
                 else rl.window_start
               end
  returning hits into v_hits;

  -- Opportunistic cleanup of stale windows.
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_max;
end;
$$;
revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;

-- -----------------------------------------------------------------------------
-- Dashboard summary (counts only; respects the caller's permissions).
-- -----------------------------------------------------------------------------
create or replace function public.dashboard_summary()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  result jsonb := '{}'::jsonb;
begin
  if not public.is_staff() then
    raise exception 'Not authorized' using errcode = 'insufficient_privilege';
  end if;

  if public.can_manage_content() then
    result := result || jsonb_build_object(
      'products_total', (select count(*) from public.products where status <> 'archived'),
      'products_published', (select count(*) from public.products where status = 'published'),
      'products_draft', (select count(*) from public.products where status = 'draft'),
      'gallery_items', (select count(*) from public.gallery_items),
      'posts_published', (select count(*) from public.posts where status = 'published')
    );
  end if;

  if public.can_manage_operations() then
    result := result || jsonb_build_object(
      'inquiries_new', (select count(*) from public.inquiries where status = 'new'),
      'inquiries_open', (select count(*) from public.inquiries where status in ('contacted', 'in_progress', 'quoted')),
      'inquiries_last_30_days', (select count(*) from public.inquiries where created_at >= now() - interval '30 days'),
      'messages_new', (select count(*) from public.contact_messages where status = 'new'),
      'tours_pending', (select count(*) from public.tour_requests where status = 'pending'),
      'follow_ups_due', (select count(*) from public.inquiry_follow_ups where completed_at is null and due_on <= current_date)
    );
  end if;

  if public.can_manage_recruitment() then
    result := result || jsonb_build_object(
      'jobs_open', (select count(*) from public.job_openings where status = 'open'),
      'applications_new', (select count(*) from public.job_applications where status = 'received')
    );
  end if;

  return result;
end;
$$;
