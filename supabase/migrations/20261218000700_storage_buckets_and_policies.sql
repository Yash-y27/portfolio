-- Public-read buckets; only admins can upload, replace or delete files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 5242880,
     array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('documents', 'documents', true, 10485760,
     array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "admin uploads portfolio files" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('media', 'documents') and (select public.is_admin()));

create policy "admin updates portfolio files" on storage.objects
  for update to authenticated
  using (bucket_id in ('media', 'documents') and (select public.is_admin()))
  with check (bucket_id in ('media', 'documents') and (select public.is_admin()));

create policy "admin deletes portfolio files" on storage.objects
  for delete to authenticated
  using (bucket_id in ('media', 'documents') and (select public.is_admin()));

-- Admins can list files (public URLs work without a select policy).
create policy "admin lists portfolio files" on storage.objects
  for select to authenticated
  using (bucket_id in ('media', 'documents') and (select public.is_admin()));
