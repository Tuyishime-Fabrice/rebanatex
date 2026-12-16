-- Activity entries can reveal what happens in areas a role cannot open
-- (recruitment, inquiries). Administrators see the whole log; other staff see
-- only their own entries.
drop policy if exists "activity_log: staff read" on public.activity_log;
create policy "activity_log: admins read all, staff read own" on public.activity_log
  for select to authenticated
  using (
    public.can_manage_operations()
    or (public.is_staff() and actor_id = (select auth.uid()))
  );
