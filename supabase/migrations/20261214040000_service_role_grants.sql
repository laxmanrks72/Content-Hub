-- The meta-callback Edge Function uses the service_role key to check the business and save the
-- connected Pages. New Supabase projects do not grant service_role access to new tables either,
-- so without this the check fails and the app shows "Could not connect (business)".
grant usage on schema public to service_role;
grant select on table public.businesses to service_role;
grant select, insert, update, delete on table public.social_accounts to service_role;
