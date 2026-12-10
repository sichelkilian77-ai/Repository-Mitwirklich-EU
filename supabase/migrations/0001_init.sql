-- Mitwirklich – Supabase schema
-- Run this migration in the Supabase SQL editor or with the Supabase CLI.

create extension if not exists pgcrypto;

create type public.user_role as enum ('volunteer', 'provider', 'admin');
create type public.listing_status as enum ('active', 'paused', 'filled', 'removed');
create type public.application_status as enum ('pending', 'accepted', 'rejected', 'completed');
create type public.hours_status as enum ('pending', 'verified', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  first_name text not null,
  last_name text not null,
  city text not null default '',
  age_group text not null default '18-24',
  role public.user_role not null default 'volunteer',
  interests text[] not null default '{}',
  skills text[] not null default '{}',
  availability text[] not null default '{}',
  experience text not null default '',
  preferred_hours integer not null default 4 check (preferred_hours between 0 and 40),
  provider_name text,
  provider_description text,
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  description text not null default '',
  contact_email text,
  city text not null default '',
  website text,
  logo_url text,
  created_at timestamptz not null default now()
);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 6 and 100),
  description text not null check (char_length(description) >= 30),
  category text not null,
  city text not null,
  image_url text,
  commitment text not null,
  period_start date,
  period_end date,
  skills text[] not null default '{}',
  requirements text not null default '',
  slots integer not null default 1 check (slots between 1 and 500),
  status public.listing_status not null default 'active',
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (period_end is null or period_start is null or period_end >= period_start)
);

create index listings_status_created_idx on public.listings(status, created_at desc);
create index listings_city_idx on public.listings(city);
create index listings_category_idx on public.listings(category);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  provider_id uuid not null references public.profiles(id) on delete cascade,
  message text not null check (char_length(message) between 10 and 1200),
  status public.application_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique (listing_id, applicant_id)
);

create index applications_provider_idx on public.applications(provider_id, created_at desc);
create index applications_applicant_idx on public.applications(applicant_id, created_at desc);

create table public.submitted_hours (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  volunteer_id uuid not null references public.profiles(id) on delete cascade,
  provider_id uuid not null references public.profiles(id) on delete cascade,
  hours numeric(7,2) not null check (hours > 0 and hours <= 100),
  period text not null,
  note text not null default '',
  status public.hours_status not null default 'pending',
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  unique (application_id, period)
);

create index submitted_hours_provider_idx on public.submitted_hours(provider_id, status);
create index submitted_hours_volunteer_idx on public.submitted_hours(volunteer_id, created_at desc);

create table public.verified_points (
  id uuid primary key default gen_random_uuid(),
  hours_submission_id uuid not null unique references public.submitted_hours(id) on delete restrict,
  volunteer_id uuid not null references public.profiles(id) on delete restrict,
  provider_id uuid not null references public.profiles(id) on delete restrict,
  hours numeric(7,2) not null check (hours > 0),
  points numeric(7,2) not null check (points = hours),
  created_at timestamptz not null default now()
);

create index verified_points_volunteer_idx on public.verified_points(volunteer_id, created_at desc);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  volunteer_id uuid not null references public.profiles(id) on delete cascade,
  certificate_code text not null unique,
  issued_at timestamptz not null default now(),
  total_hours numeric(9,2) not null check (total_hours >= 0),
  storage_path text
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 8 and 800),
  status text not null default 'open' check (status in ('open', 'reviewed')),
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- Keep profile email and ownership tied to the authenticated user. Admin is granted manually by a trusted project owner.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'); $$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.listings enable row level security;
alter table public.applications enable row level security;
alter table public.submitted_hours enable row level security;
alter table public.verified_points enable row level security;
alter table public.certificates enable row level security;
alter table public.reports enable row level security;
alter table public.notifications enable row level security;

create policy "profiles select own or admin" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update own or admin" on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

create policy "organizations public read" on public.organizations for select to anon, authenticated using (true);
create policy "organizations owner insert" on public.organizations for insert to authenticated with check (owner_id = auth.uid());
create policy "organizations owner update" on public.organizations for update to authenticated using (owner_id = auth.uid() or public.is_admin()) with check (owner_id = auth.uid() or public.is_admin());
create policy "organizations owner delete" on public.organizations for delete to authenticated using (owner_id = auth.uid() or public.is_admin());

create policy "active listings public read" on public.listings for select to anon, authenticated using (status = 'active' or provider_id = auth.uid() or public.is_admin());
create policy "providers create listings" on public.listings for insert to authenticated with check (provider_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('provider','admin')));
create policy "provider update listing" on public.listings for update to authenticated using (provider_id = auth.uid() or public.is_admin()) with check (provider_id = auth.uid() or public.is_admin());
create policy "provider delete listing" on public.listings for delete to authenticated using (provider_id = auth.uid() or public.is_admin());

create policy "applicant or provider read applications" on public.applications for select to authenticated using (applicant_id = auth.uid() or provider_id = auth.uid() or public.is_admin());
create policy "volunteer submit application" on public.applications for insert to authenticated with check (
  applicant_id = auth.uid()
  and exists (select 1 from public.listings l where l.id = listing_id and l.provider_id = provider_id and l.status = 'active')
);
create policy "provider updates application status" on public.applications for update to authenticated using (provider_id = auth.uid() or public.is_admin()) with check (provider_id = auth.uid() or public.is_admin());

create policy "hours readable by both parties" on public.submitted_hours for select to authenticated using (volunteer_id = auth.uid() or provider_id = auth.uid() or public.is_admin());
create policy "volunteer submits hours after acceptance" on public.submitted_hours for insert to authenticated with check (
  volunteer_id = auth.uid()
  and exists (select 1 from public.applications a where a.id = application_id and a.applicant_id = auth.uid() and a.provider_id = provider_id and a.status = 'accepted')
  and exists (select 1 from public.listings l where l.id = listing_id and l.provider_id = provider_id)
);

-- No direct UPDATE policy on submitted_hours: approval/rejection must go through the checked RPC below.
create policy "points readable by involved user" on public.verified_points for select to authenticated using (volunteer_id = auth.uid() or provider_id = auth.uid() or public.is_admin());
create policy "certificate owner read" on public.certificates for select to authenticated using (volunteer_id = auth.uid() or public.is_admin());
create policy "certificate owner create" on public.certificates for insert to authenticated with check (volunteer_id = auth.uid());
create policy "reports reporter or admin read" on public.reports for select to authenticated using (reporter_id = auth.uid() or public.is_admin());
create policy "authenticated create report" on public.reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "admin update reports" on public.reports for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "notification owner read" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notification owner update" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Atomic approval: locks the submission row, verifies provider ownership, and credits at most once.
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

  if p_approved then
    insert into public.verified_points(hours_submission_id, volunteer_id, provider_id, hours, points)
    values (submission.id, submission.volunteer_id, submission.provider_id, submission.hours, submission.hours)
    on conflict (hours_submission_id) do nothing;

    update public.submitted_hours
    set status = 'verified', verified_at = now()
    where id = submission.id;

    update public.applications
    set status = 'completed'
    where id = submission.application_id;
  else
    update public.submitted_hours
    set status = 'rejected'
    where id = submission.id;
  end if;
end;
$$;

revoke all on function public.decide_submitted_hours(uuid, boolean) from public;
grant execute on function public.decide_submitted_hours(uuid, boolean) to authenticated;

-- Optional Storage buckets. Create these buckets in Storage UI or uncomment in SQL if storage schema access is enabled.
-- insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- values ('listing-images', 'listing-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
-- on conflict (id) do nothing;
-- Restrict uploads to authenticated providers and use object ownership policies before enabling uploads.