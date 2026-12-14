-- Create profiles as part of Supabase Auth user creation.
-- This works even when Confirm Email is enabled and no client session exists yet.

create or replace function public.handle_new_auth_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  metadata jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  new_role public.user_role;
  new_interests text[] := '{}';
  new_skills text[] := '{}';
  new_availability text[] := '{}';
begin
  -- Public sign-up may create volunteer or provider accounts only.
  new_role := case
    when metadata ->> 'role' = 'provider' then 'provider'::public.user_role
    else 'volunteer'::public.user_role
  end;

  if jsonb_typeof(metadata -> 'interests') = 'array' then
    select coalesce(array_agg(value), '{}') into new_interests
    from (
      select value
      from jsonb_array_elements_text(metadata -> 'interests') as entries(value)
      limit 30
    ) as safe_values;
  end if;

  if jsonb_typeof(metadata -> 'skills') = 'array' then
    select coalesce(array_agg(value), '{}') into new_skills
    from (
      select value
      from jsonb_array_elements_text(metadata -> 'skills') as entries(value)
      limit 30
    ) as safe_values;
  end if;

  if jsonb_typeof(metadata -> 'availability') = 'array' then
    select coalesce(array_agg(value), '{}') into new_availability
    from (
      select value
      from jsonb_array_elements_text(metadata -> 'availability') as entries(value)
      limit 20
    ) as safe_values;
  end if;

  insert into public.profiles (
    id, email, first_name, last_name, city, age_group, role,
    interests, skills, availability, experience, preferred_hours,
    provider_name, provider_description
  )
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(nullif(btrim(metadata ->> 'firstName'), ''), 'Neues Mitglied'), 80),
    left(coalesce(metadata ->> 'lastName', ''), 80),
    left(coalesce(metadata ->> 'city', ''), 100),
    coalesce(nullif(metadata ->> 'ageGroup', ''), 'Nicht angegeben'),
    new_role,
    new_interests,
    new_skills,
    new_availability,
    left(coalesce(metadata ->> 'experience', ''), 2000),
    case
      when coalesce(metadata ->> 'preferredHours', '') ~ '^[0-9]{1,3}
        then least(greatest((metadata ->> 'preferredHours')::integer, 0), 40)
      else 4
    end,
    nullif(left(coalesce(metadata ->> 'providerName', ''), 120), ''),
    nullif(left(coalesce(metadata ->> 'providerDescription', ''), 1000), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_profile() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_auth_profile();

-- Repair Auth users created by the old client flow, which attempted to insert a
-- profile before email confirmation and therefore could fail under the profiles RLS policy.
insert into public.profiles (
  id, email, first_name, last_name, city, age_group, role,
  interests, skills, availability, experience, preferred_hours,
  provider_name, provider_description
)
select
  u.id,
  coalesce(u.email, ''),
  left(coalesce(nullif(btrim(u.raw_user_meta_data ->> 'firstName'), ''), 'Neues Mitglied'), 80),
  left(coalesce(u.raw_user_meta_data ->> 'lastName', ''), 80),
  left(coalesce(u.raw_user_meta_data ->> 'city', ''), 100),
  coalesce(nullif(u.raw_user_meta_data ->> 'ageGroup', ''), 'Nicht angegeben'),
  case
    when u.raw_user_meta_data ->> 'role' = 'provider' then 'provider'::public.user_role
    else 'volunteer'::public.user_role
  end,
  '{}', '{}', '{}',
  '',
  4,
  nullif(left(coalesce(u.raw_user_meta_data ->> 'providerName', ''), 120), ''),
  nullif(left(coalesce(u.raw_user_meta_data ->> 'providerDescription', ''), 1000), '')
from auth.users u
where not exists (
  select 1 from public.profiles p where p.id = u.id
)
on conflict (id) do nothing;

        then least(greatest((metadata ->> 'preferredHours')::integer, 0), 40)
      else 4
    end,
    nullif(left(coalesce(metadata ->> 'providerName', ''), 120), ''),
    nullif(left(coalesce(metadata ->> 'providerDescription', ''), 1000), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_profile() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_auth_profile();

-- Repair Auth users created by the old client flow, which attempted to insert a
-- profile before email confirmation and therefore could fail under the profiles RLS policy.
insert into public.profiles (
  id, email, first_name, last_name, city, age_group, role,
  interests, skills, availability, experience, preferred_hours,
  provider_name, provider_description
)
select
  u.id,
  coalesce(u.email, ''),
  left(coalesce(nullif(btrim(u.raw_user_meta_data ->> 'firstName'), ''), 'Neues Mitglied'), 80),
  left(coalesce(u.raw_user_meta_data ->> 'lastName', ''), 80),
  left(coalesce(u.raw_user_meta_data ->> 'city', ''), 100),
  coalesce(nullif(u.raw_user_meta_data ->> 'ageGroup', ''), 'Nicht angegeben'),
  case
    when u.raw_user_meta_data ->> 'role' = 'provider' then 'provider'::public.user_role
    else 'volunteer'::public.user_role
  end,
  '{}', '{}', '{}',
  '',
  4,
  nullif(left(coalesce(u.raw_user_meta_data ->> 'providerName', ''), 120), ''),
  nullif(left(coalesce(u.raw_user_meta_data ->> 'providerDescription', ''), 1000), '')
from auth.users u
where not exists (
  select 1 from public.profiles p where p.id = u.id
)
on conflict (id) do nothing;
