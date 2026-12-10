-- Security hardening for profile roles, application records and image storage.

create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  -- Trusted SQL editor/service-role operations have no end-user auth.uid().
  if auth.uid() is not null then
    if tg_op = 'INSERT' and new.role = 'admin' and not public.is_admin() then
      raise exception 'Administrator role cannot be self-assigned';
    end if;
    if tg_op = 'UPDATE' and new.role is distinct from old.role and not public.is_admin() then
      raise exception 'Only an administrator may change account roles';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
before insert or update on public.profiles
for each row execute function public.protect_profile_role();

create or replace function public.protect_application_fields()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is not null then
    if new.id is distinct from old.id
      or new.listing_id is distinct from old.listing_id
      or new.applicant_id is distinct from old.applicant_id
      or new.provider_id is distinct from old.provider_id
      or new.message is distinct from old.message
      or new.created_at is distinct from old.created_at then
      raise exception 'Application identity and message fields are immutable';
    end if;
    if old.provider_id <> auth.uid() and not public.is_admin() then
      raise exception 'Only the responsible provider may update an application';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists applications_protect_fields on public.applications;
create trigger applications_protect_fields
before update on public.applications
for each row execute function public.protect_application_fields();

create or replace function public.protect_submitted_hours()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if coalesce(current_setting('app.hours_rpc', true), '') <> 'trusted' and auth.uid() is not null then
    raise exception 'Hour decisions must use the verified decision function';
  end if;
  return new;
end;
$$;

drop trigger if exists submitted_hours_protect_update on public.submitted_hours;
create trigger submitted_hours_protect_update
before update on public.submitted_hours
for each row execute function public.protect_submitted_hours();

create or replace function public.decide_submitted_hours(p_submission_id uuid, p_approved boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  submission public.submitted_hours%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into submission
  from public.submitted_hours
  where id = p_submission_id
  for update;

  if not found then
    raise exception 'Hours submission not found';
  end if;

  if submission.provider_id <> auth.uid() and not public.is_admin() then
    raise exception 'Only the responsible provider may decide this submission';
  end if;

  if submission.status <> 'pending' then
    raise exception 'This hours submission has already been processed';
  end if;

  perform set_config('app.hours_rpc', 'trusted', true);

  if p_approved then
    insert into public.verified_points(hours_submission_id, volunteer_id, provider_id, hours, points)
    values (submission.id, submission.volunteer_id, submission.provider_id, submission.hours, submission.hours)
    on conflict (hours_submission_id) do nothing;

    update public.submitted_hours set status = 'verified', verified_at = now() where id = submission.id;
    update public.applications set status = 'completed' where id = submission.application_id;
    insert into public.notifications(user_id, title, body)
    values (submission.volunteer_id, 'Stunden bestätigt', submission.hours::text || ' Stunden wurden bestätigt und als Punkte gutgeschrieben.');
  else
    update public.submitted_hours set status = 'rejected' where id = submission.id;
    insert into public.notifications(user_id, title, body)
    values (submission.volunteer_id, 'Stundenmeldung abgelehnt', 'Deine Stundenmeldung wurde vom Anbieter abgelehnt. Bitte kläre Rückfragen direkt mit dem Anbieter.');
  end if;
end;
$$;

revoke all on function public.decide_submitted_hours(uuid, boolean) from public;
grant execute on function public.decide_submitted_hours(uuid, boolean) to authenticated;

-- Public organization records exclude the private contact_email column.
revoke all on public.organizations from anon, authenticated;
grant select (id, owner_id, name, description, city, website, logo_url, created_at)
  on public.organizations to anon, authenticated;
grant insert (owner_id, name, description, city, website, logo_url)
  on public.organizations to authenticated;
grant update (name, description, city, website, logo_url)
  on public.organizations to authenticated;
grant delete on public.organizations to authenticated;

-- Private contact details remain in profiles/organizations. This bucket only contains listing imagery.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-images', 'listing-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "listing images are public" on storage.objects
for select to anon, authenticated using (bucket_id = 'listing-images');

create policy "provider uploads own listing images" on storage.objects
for insert to authenticated with check (
  bucket_id = 'listing-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "provider updates own listing images" on storage.objects
for update to authenticated using (
  bucket_id = 'listing-images' and (storage.foldername(name))[1] = auth.uid()::text
) with check (
  bucket_id = 'listing-images' and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "provider deletes own listing images" on storage.objects
for delete to authenticated using (
  bucket_id = 'listing-images' and (storage.foldername(name))[1] = auth.uid()::text
);

-- No direct certificate insert: a production certificate record should be created by a
-- database function that derives its total from verified_points, not a client-supplied total.
drop policy if exists "certificate owner create" on public.certificates;

-- Store minimal public display names on transactional rows instead of exposing profile emails.
alter table public.listings add column if not exists provider_name text;
alter table public.applications add column if not exists applicant_name text;
alter table public.submitted_hours add column if not exists volunteer_name text;

create or replace function public.set_listing_provider_name()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.provider_name is null or btrim(new.provider_name) = '' then
    select coalesce(nullif(btrim(p.provider_name), ''), concat_ws(' ', p.first_name, p.last_name), 'Anbieter')
      into new.provider_name
      from public.profiles p where p.id = new.provider_id;
  end if;
  return new;
end;
$$;

create or replace function public.set_application_applicant_name()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.applicant_name is null or btrim(new.applicant_name) = '' then
    select concat_ws(' ', p.first_name, p.last_name)
      into new.applicant_name
      from public.profiles p where p.id = new.applicant_id;
  end if;
  return new;
end;
$$;

create or replace function public.set_hours_volunteer_name()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.volunteer_name is null or btrim(new.volunteer_name) = '' then
    select concat_ws(' ', p.first_name, p.last_name)
      into new.volunteer_name
      from public.profiles p where p.id = new.volunteer_id;
  end if;
  return new;
end;
$$;

drop trigger if exists listings_set_provider_name on public.listings;
create trigger listings_set_provider_name
before insert on public.listings
for each row execute function public.set_listing_provider_name();

drop trigger if exists applications_set_applicant_name on public.applications;
create trigger applications_set_applicant_name
before insert on public.applications
for each row execute function public.set_application_applicant_name();

drop trigger if exists hours_set_volunteer_name on public.submitted_hours;
create trigger hours_set_volunteer_name
before insert on public.submitted_hours
for each row execute function public.set_hours_volunteer_name();

update public.listings l
set provider_name = coalesce(nullif(btrim(p.provider_name), ''), concat_ws(' ', p.first_name, p.last_name), 'Anbieter')
from public.profiles p
where p.id = l.provider_id and (l.provider_name is null or btrim(l.provider_name) = '');
