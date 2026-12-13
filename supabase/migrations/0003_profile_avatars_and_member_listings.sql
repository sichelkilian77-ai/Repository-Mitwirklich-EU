-- Add public profile images while keeping profile records private.
alter table public.profiles
  add column if not exists avatar_url text;

-- Every authenticated member may publish an opportunity under their own profile.
-- The existing role-protection trigger remains in place; this does not change account roles.
drop policy if exists "providers create listings" on public.listings;
create policy "members create own listings" on public.listings
  for insert to authenticated
  with check (
    provider_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
    )
  );

-- Profile pictures are public to display, but only the owner may upload, replace or delete them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-avatars', 'profile-avatars', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "profile avatars are public" on storage.objects;
create policy "profile avatars are public" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'profile-avatars');

drop policy if exists "members upload own profile avatar" on storage.objects;
create policy "members upload own profile avatar" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "members update own profile avatar" on storage.objects;
create policy "members update own profile avatar" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "members delete own profile avatar" on storage.objects;
create policy "members delete own profile avatar" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'profile-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
