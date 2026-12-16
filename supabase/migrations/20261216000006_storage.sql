-- =============================================================================
-- RE-BANATEX — Storage buckets and access policies
--   Public buckets serve website imagery through public URLs; writes are
--   restricted to content managers. Job application documents live in a
--   private bucket: only recruiters can read them (via short-lived signed
--   URLs), and only the server can write them.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 10485760,
     array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('gallery', 'gallery', true, 15728640,
     array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('team', 'team', true, 5242880,
     array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('media', 'media', true, 15728640,
     array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf']),
  ('job-applications', 'job-applications', false, 10485760,
     array['application/pdf', 'application/msword',
           'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Website imagery: content managers upload, replace and delete.
create policy "website media: content managers insert" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('product-images', 'gallery', 'team', 'media') and public.can_manage_content());
create policy "website media: content managers update" on storage.objects
  for update to authenticated
  using (bucket_id in ('product-images', 'gallery', 'team', 'media') and public.can_manage_content())
  with check (bucket_id in ('product-images', 'gallery', 'team', 'media') and public.can_manage_content());
create policy "website media: content managers delete" on storage.objects
  for delete to authenticated
  using (bucket_id in ('product-images', 'gallery', 'team', 'media') and public.can_manage_content());
create policy "website media: staff list" on storage.objects
  for select to authenticated
  using (bucket_id in ('product-images', 'gallery', 'team', 'media') and public.is_staff());

-- Application documents: recruiters read & delete; uploads only via the server.
create policy "applications: recruiters read" on storage.objects
  for select to authenticated
  using (bucket_id = 'job-applications' and public.can_manage_recruitment());
create policy "applications: recruiters delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'job-applications' and public.can_manage_recruitment());
