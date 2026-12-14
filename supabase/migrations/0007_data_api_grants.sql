-- Explicit SQL privileges for the Supabase Data API.
-- RLS policies remain the row-level security boundary; these grants only let
-- the intended API roles reach the tables. Private tables stay unavailable to anon.

grant usage on schema public to anon, authenticated;
grant usage on type public.user_role to authenticated;
grant usage on type public.listing_status to anon, authenticated;
grant usage on type public.application_status to authenticated;
grant usage on type public.hours_status to authenticated;

-- Remove any inherited broad/public access from private application data.
revoke all on table
  public.profiles,
  public.applications,
  public.submitted_hours,
  public.verified_points,
  public.certificates,
  public.reports,
  public.notifications,
  public.application_messages
from public, anon;

-- Member profiles: a user can only read/insert/update their own profile
-- (or an administrator can act under the existing RLS policies).
grant select, insert, update on table public.profiles to authenticated;

-- Opportunities are public to read; all writes remain subject to the existing
-- owner/member/admin RLS policies.
grant select on table public.listings to anon, authenticated;
grant insert, update on table public.listings to authenticated;

-- Optional organisation records have public read and owner-managed write policies.
grant select on table public.organizations to anon, authenticated;
grant insert, update, delete on table public.organizations to authenticated;

-- Applications are visible only to their applicant, responsible provider or admin.
grant select, insert, update on table public.applications to authenticated;

-- Hours can be submitted by the volunteer and read by involved parties.
-- Approval/rejection still goes exclusively through the checked SECURITY DEFINER RPC.
grant select, insert on table public.submitted_hours to authenticated;
grant select on table public.verified_points to authenticated;
grant select on table public.certificates to authenticated;

-- Reports are visible to their reporter / admins; only admins can update status.
grant select, insert, update on table public.reports to authenticated;

-- Notifications are owner-readable / owner-updatable under the existing RLS policies.
grant select, update on table public.notifications to authenticated;

-- Keep the participant-only chat permissions and public review feed explicit.
grant select, insert on table public.application_messages to authenticated;
grant select on table public.reviews to anon, authenticated;
grant insert, delete on table public.reviews to authenticated;

grant execute on function public.decide_submitted_hours(uuid, boolean) to authenticated;

-- Fail the migration with a useful message if a critical API privilege was missed.
do $$
begin
  if not has_schema_privilege('authenticated', 'public', 'USAGE') then
    raise exception 'Mitwirklich setup incomplete: authenticated role has no USAGE on schema public';
  end if;
  if not has_table_privilege('authenticated', 'public.profiles', 'SELECT')
    or not has_table_privilege('authenticated', 'public.profiles', 'INSERT')
    or not has_table_privilege('authenticated', 'public.profiles', 'UPDATE') then
    raise exception 'Mitwirklich setup incomplete: authenticated role is missing a required profiles privilege';
  end if;
  if not has_table_privilege('anon', 'public.listings', 'SELECT') then
    raise exception 'Mitwirklich setup incomplete: anonymous visitors cannot read listings';
  end if;
end;
$$;

notify pgrst, 'reload schema';
