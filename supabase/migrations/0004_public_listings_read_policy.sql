-- Ensure published opportunities are readable by every visitor and signed-in member.
-- Providers can also read their own non-public listings; admins retain moderation access.
drop policy if exists "active listings public read" on public.listings;
create policy "active listings public read" on public.listings
  for select to anon, authenticated
  using (
    status = 'active'
    or provider_id = auth.uid()
    or public.is_admin()
  );

grant select on public.listings to anon, authenticated;

-- Deletion in the application is intentionally a soft-delete (status = 'removed').
-- Keep the existing provider/admin UPDATE policy; do not cascade away applications,
-- submitted hours, or verified-point history when an opportunity is retired.
