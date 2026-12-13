-- Messaging, reciprocal reliability reviews and report moderation for Mitwirklich.

create table if not exists public.application_messages (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists application_messages_thread_idx
  on public.application_messages(application_id, created_at);

alter table public.application_messages enable row level security;

drop policy if exists "application participants read messages" on public.application_messages;
create policy "application participants read messages" on public.application_messages
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.applications a
      where a.id = application_id
        and (a.applicant_id = auth.uid() or a.provider_id = auth.uid())
    )
  );

drop policy if exists "application participants send messages" on public.application_messages;
create policy "application participants send messages" on public.application_messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (
      select 1 from public.applications a
      where a.id = application_id
        and (a.applicant_id = auth.uid() or a.provider_id = auth.uid())
    )
  );

grant select, insert on public.application_messages to authenticated;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewee_id uuid not null references public.profiles(id) on delete cascade,
  reviewer_name text not null default '',
  reviewee_name text not null default '',
  listing_title text not null default '',
  rating integer not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  unique (application_id, reviewer_id),
  check (reviewer_id <> reviewee_id)
);

create index if not exists reviews_listing_created_idx
  on public.reviews(listing_id, created_at desc);
create index if not exists reviews_reviewee_created_idx
  on public.reviews(reviewee_id, created_at desc);

alter table public.reviews enable row level security;

-- A review may be created only by one of the two participants, after the work is completed.
-- Public reads expose only first names / public provider names, never email addresses.
create or replace function public.set_and_validate_review_metadata()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  application_row public.applications%rowtype;
  reviewer_profile public.profiles%rowtype;
  reviewee_profile public.profiles%rowtype;
  listing_row public.listings%rowtype;
begin
  select * into application_row
  from public.applications
  where id = new.application_id and listing_id = new.listing_id;

  if not found or application_row.status <> 'completed' then
    raise exception 'Reviews are available only for completed applications';
  end if;

  if not (
    (new.reviewer_id = application_row.applicant_id and new.reviewee_id = application_row.provider_id)
    or
    (new.reviewer_id = application_row.provider_id and new.reviewee_id = application_row.applicant_id)
  ) then
    raise exception 'Only the other participant of this application may be reviewed';
  end if;

  select * into reviewer_profile from public.profiles where id = new.reviewer_id;
  select * into reviewee_profile from public.profiles where id = new.reviewee_id;
  select * into listing_row from public.listings where id = new.listing_id;

  new.reviewer_name := case
    when reviewer_profile.role = 'provider' or reviewer_profile.role = 'admin'
      then coalesce(nullif(btrim(reviewer_profile.provider_name), ''), reviewer_profile.first_name)
    else reviewer_profile.first_name
  end;
  new.reviewee_name := case
    when reviewee_profile.role = 'provider' or reviewee_profile.role = 'admin'
      then coalesce(nullif(btrim(reviewee_profile.provider_name), ''), reviewee_profile.first_name)
    else reviewee_profile.first_name
  end;
  new.listing_title := listing_row.title;
  return new;
end;
$$;

drop trigger if exists reviews_validate_metadata on public.reviews;
create trigger reviews_validate_metadata
before insert on public.reviews
for each row execute function public.set_and_validate_review_metadata();

drop policy if exists "public read reviews" on public.reviews;
create policy "public read reviews" on public.reviews
  for select to anon, authenticated using (true);

drop policy if exists "participants review completed applications" on public.reviews;
create policy "participants review completed applications" on public.reviews
  for insert to authenticated
  with check (
    reviewer_id = auth.uid()
    and exists (
      select 1 from public.applications a
      where a.id = application_id
        and a.listing_id = listing_id
        and a.status = 'completed'
        and (
          (a.applicant_id = auth.uid() and a.provider_id = reviewee_id)
          or
          (a.provider_id = auth.uid() and a.applicant_id = reviewee_id)
        )
    )
  );

drop policy if exists "admins delete reviews" on public.reviews;
create policy "admins delete reviews" on public.reviews
  for delete to authenticated using (public.is_admin());

grant select on public.reviews to anon, authenticated;
grant insert, delete on public.reviews to authenticated;

-- Existing reports can be marked as reviewed by administrators; migration 0001 grants
-- UPDATE access only through the dedicated administrator policy.
