-- =============================================================================
-- RE-BANATEX — Foundation
-- Extensions, shared helpers, languages, profiles, roles and the activity log.
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- -----------------------------------------------------------------------------
-- Shared trigger: keep updated_at current
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Languages: every *_translations table references this table, so adding a
-- language is a data change (insert a row), never a schema change.
-- -----------------------------------------------------------------------------
create table public.languages (
  code        text primary key check (code ~ '^[a-z]{2,3}(-[A-Z]{2})?$'),
  name        text not null,
  native_name text not null,
  is_default  boolean not null default false,
  is_enabled  boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index languages_single_default on public.languages (is_default) where is_default;
create trigger languages_updated_at before update on public.languages
  for each row execute function public.set_updated_at();

comment on table public.languages is
  'Supported content languages. is_enabled controls public availability; translations for disabled languages can be prepared in advance.';

-- -----------------------------------------------------------------------------
-- Staff profiles (1:1 with auth.users). Public sign-up is disabled; staff are
-- invited by a super admin.
-- -----------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text,
  avatar_path text,
  is_active   boolean not null default true,
  last_seen_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index profiles_email_key on public.profiles (lower(email));
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Roles
--   super_admin : everything, including staff/role management
--   admin       : all business operations, content, settings
--   editor      : website content and product catalogue
--   hr          : job openings and job applications
-- -----------------------------------------------------------------------------
create type public.app_role as enum ('super_admin', 'admin', 'editor', 'hr');

create table public.user_roles (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  role       public.app_role not null,
  granted_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);
create index user_roles_role_idx on public.user_roles (role);

-- True when the current user is active and holds one of the given roles.
-- super_admin implicitly satisfies every check.
create or replace function public.has_role(required public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.profiles p on p.id = ur.user_id
    where ur.user_id = (select auth.uid())
      and p.is_active
      and (ur.role = any (required) or ur.role = 'super_admin')
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.profiles p on p.id = ur.user_id
    where ur.user_id = (select auth.uid()) and p.is_active
  );
$$;

-- Convenience predicates used throughout the RLS policies.
create or replace function public.can_manage_content()
returns boolean language sql stable set search_path = ''
as $$ select public.has_role(array['admin', 'editor']::public.app_role[]); $$;

create or replace function public.can_manage_operations()
returns boolean language sql stable set search_path = ''
as $$ select public.has_role(array['admin']::public.app_role[]); $$;

create or replace function public.can_manage_recruitment()
returns boolean language sql stable set search_path = ''
as $$ select public.has_role(array['admin', 'hr']::public.app_role[]); $$;

create or replace function public.is_super_admin()
returns boolean language sql stable set search_path = ''
as $$ select public.has_role(array['super_admin']::public.app_role[]); $$;

-- Never allow the last active super admin to be removed or demoted.
create or replace function public.protect_last_super_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role = 'super_admin' and not exists (
    select 1 from public.user_roles ur
    join public.profiles p on p.id = ur.user_id
    where ur.role = 'super_admin' and p.is_active and ur.user_id <> old.user_id
  ) then
    raise exception 'Cannot remove the last active super admin'
      using errcode = 'check_violation';
  end if;
  return old;
end;
$$;

create trigger user_roles_protect_last_super_admin
  before delete on public.user_roles
  for each row execute function public.protect_last_super_admin();

-- -----------------------------------------------------------------------------
-- Activity log: an append-only audit trail of administrative actions.
-- -----------------------------------------------------------------------------
create table public.activity_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid references public.profiles (id) on delete set null,
  action      text not null check (char_length(action) between 1 and 64),
  entity_type text not null check (char_length(entity_type) between 1 and 64),
  entity_id   text,
  summary     text not null check (char_length(summary) <= 500),
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index activity_log_created_idx on public.activity_log (created_at desc);
create index activity_log_entity_idx on public.activity_log (entity_type, entity_id);
create index activity_log_actor_idx on public.activity_log (actor_id);

-- -----------------------------------------------------------------------------
-- Human-friendly reference numbers (RBX-2026-00042 etc.)
-- -----------------------------------------------------------------------------
create sequence public.inquiry_reference_seq;
create sequence public.tour_reference_seq;
create sequence public.application_reference_seq;

create or replace function public.next_reference(prefix text, seq regclass)
returns text
language sql
volatile
set search_path = ''
as $$
  select prefix || '-' || to_char(now(), 'YYYY') || '-' || lpad(nextval(seq)::text, 5, '0');
$$;
