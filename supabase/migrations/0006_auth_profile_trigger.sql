-- Mitwirklich: create a profile automatically for every Supabase Auth user.
-- This supports both immediate sessions and email-confirmation registrations.

create or replace function public.handle_new_auth_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    email,
    first_name,
    last_name,
    city,
    age_group,
    role,
    interests,
    skills,
    availability,
    experience,
    preferred_hours,
    provider_name,
    provider_description
  )
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'firstName'), ''), 'Mitglied'),
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'lastName'), ''), ''),
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'city'), ''), ''),
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'ageGroup'), ''), '18-24'),
    case
      when new.raw_user_meta_data ->> 'role' = 'provider' then 'provider'::public.user_role
      else 'volunteer'::public.user_role
    end,
    case
      when jsonb_typeof(new.raw_user_meta_data -> 'interests') = 'array'
        then array(select jsonb_array_elements_text(new.raw_user_meta_data -> 'interests'))
      else '{}'::text[]
    end,
    case
      when jsonb_typeof(new.raw_user_meta_data -> 'skills') = 'array'
        then array(select jsonb_array_elements_text(new.raw_user_meta_data -> 'skills'))
      else '{}'::text[]
    end,
    case
      when jsonb_typeof(new.raw_user_meta_data -> 'availability') = 'array'
        then array(select jsonb_array_elements_text(new.raw_user_meta_data -> 'availability'))
      else '{}'::text[]
    end,
    coalesce(new.raw_user_meta_data ->> 'experience', ''),
    4,
    nullif(btrim(new.raw_user_meta_data ->> 'providerName'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'providerDescription'), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user_profile() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.handle_new_auth_user_profile();

-- Repair Auth users that were created before the trigger existed but do not yet
-- have a corresponding application profile. Existing profiles are not changed.
insert into public.profiles (
  id, email, first_name, last_name, city, age_group, role,
  interests, skills, availability, experience, preferred_hours,
  provider_name, provider_description
)
select
  u.id,
  coalesce(u.email, ''),
  coalesce(nullif(btrim(u.raw_user_meta_data ->> 'firstName'), ''), 'Mitglied'),
  coalesce(nullif(btrim(u.raw_user_meta_data ->> 'lastName'), ''), ''),
  coalesce(nullif(btrim(u.raw_user_meta_data ->> 'city'), ''), ''),
  coalesce(nullif(btrim(u.raw_user_meta_data ->> 'ageGroup'), ''), '18-24'),
  case
    when u.raw_user_meta_data ->> 'role' = 'provider' then 'provider'::public.user_role
    else 'volunteer'::public.user_role
  end,
  case
    when jsonb_typeof(u.raw_user_meta_data -> 'interests') = 'array'
      then array(select jsonb_array_elements_text(u.raw_user_meta_data -> 'interests'))
    else '{}'::text[]
  end,
  case
    when jsonb_typeof(u.raw_user_meta_data -> 'skills') = 'array'
      then array(select jsonb_array_elements_text(u.raw_user_meta_data -> 'skills'))
    else '{}'::text[]
  end,
  case
    when jsonb_typeof(u.raw_user_meta_data -> 'availability') = 'array'
      then array(select jsonb_array_elements_text(u.raw_user_meta_data -> 'availability'))
    else '{}'::text[]
  end,
  coalesce(u.raw_user_meta_data ->> 'experience', ''),
  4,
  nullif(btrim(u.raw_user_meta_data ->> 'providerName'), ''),
  nullif(btrim(u.raw_user_meta_data ->> 'providerDescription'), '')
from auth.users u
where not exists (
  select 1 from public.profiles p where p.id = u.id
)
on conflict (id) do nothing;
