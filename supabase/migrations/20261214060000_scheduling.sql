-- Scheduled posts (week 12, started early) and post history.
-- Run once in the SQL Editor.

-- 1) posts can now wait for a time.
alter table public.posts add column if not exists scheduled_for timestamptz;
alter table public.posts drop constraint if exists posts_status_check;
alter table public.posts add constraint posts_status_check
  check (status in ('scheduled', 'publishing', 'published', 'failed'));
create index if not exists posts_due on public.posts (scheduled_for) where status = 'scheduled';

-- 2) People may cancel their own posts that have not gone out yet.
create policy "owner cancels own scheduled posts" on public.posts for delete to authenticated
  using (owner_id = auth.uid() and status = 'scheduled');
grant delete on table public.posts to authenticated;

-- 3) Every 5 minutes, ask the publish-due function to send posts whose time has come.
--    The function only sends posts that are already due, so it needs no key.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('publish-due') where exists (select 1 from cron.job where jobname = 'publish-due');
select cron.schedule(
  'publish-due',
  '*/5 * * * *',
  $$ select net.http_post(
       url := 'https://zirvojnukcpytxuvgvby.supabase.co/functions/v1/publish-due',
       headers := '{"Content-Type": "application/json"}'::jsonb,
       body := '{}'::jsonb
     ) $$
);
