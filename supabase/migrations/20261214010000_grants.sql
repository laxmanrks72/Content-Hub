-- New Supabase projects no longer give the API roles access to new tables by default.
-- Row Level Security (in the init migration) still decides WHICH rows a person can touch;
-- these grants only let signed-in users reach the tables at all. Anonymous users get nothing.
grant usage on schema public to authenticated;

grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.businesses to authenticated;

revoke all on table public.profiles from anon;
revoke all on table public.businesses from anon;
