-- =============================================================================
-- Verification guard
-- Impact figures, milestones and partner/certification claims may only be
-- published once verified. Marking a record as verified is restricted to
-- administrators (not editors), and impact metrics record who verified them
-- and when. Enforced in the database so no client can bypass it.
-- =============================================================================

create or replace function public.guard_verification()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  is_privileged boolean :=
    coalesce(auth.role(), '') = 'service_role'
    or current_user in ('postgres', 'supabase_admin')
    or public.has_role(array['admin']::public.app_role[]);
begin
  if tg_op = 'INSERT' then
    if new.is_verified and not is_privileged then
      raise exception 'Only administrators can mark content as verified.' using errcode = '42501';
    end if;
  elsif new.is_verified is distinct from old.is_verified and not is_privileged then
    raise exception 'Only administrators can change verification.' using errcode = '42501';
  end if;

  if tg_table_name = 'impact_metrics' then
    if new.is_verified and (tg_op = 'INSERT' or not old.is_verified) then
      new.verified_by := auth.uid();
      new.verified_at := now();
    elsif not new.is_verified then
      new.verified_by := null;
      new.verified_at := null;
    end if;
  end if;
  return new;
end;
$$;

create trigger impact_metrics_guard_verification before insert or update on public.impact_metrics
  for each row execute function public.guard_verification();
create trigger milestones_guard_verification before insert or update on public.milestones
  for each row execute function public.guard_verification();
create trigger partners_guard_verification before insert or update on public.partners
  for each row execute function public.guard_verification();

-- Changing a verified figure's value un-verifies it, so it must be re-approved.
create or replace function public.reset_metric_verification()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.is_verified and new.is_verified
     and (new.value is distinct from old.value or new.unit is distinct from old.unit or new.as_of_date is distinct from old.as_of_date)
     and not public.has_role(array['admin']::public.app_role[])
     and coalesce(auth.role(), '') <> 'service_role' then
    new.is_verified := false;
    new.is_published := false;
    new.verified_by := null;
    new.verified_at := null;
  end if;
  return new;
end;
$$;

create trigger impact_metrics_reset_verification before update on public.impact_metrics
  for each row execute function public.reset_metric_verification();
