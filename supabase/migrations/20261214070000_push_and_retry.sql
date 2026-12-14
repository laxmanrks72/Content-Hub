-- Phone notifications and retry for scheduled posts (weeks 10–11).
-- Run once in the SQL Editor.

-- 1) Each phone's Expo push token, so the server can say "posted" or "failed".
create table if not exists public.push_tokens (
  token text primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  updated_at timestamptz not null default now()
);
create index if not exists push_tokens_owner on public.push_tokens (owner_id);
alter table public.push_tokens enable row level security;

create policy "owner reads own tokens" on public.push_tokens for select to authenticated
  using (owner_id = auth.uid());
create policy "owner adds own tokens" on public.push_tokens for insert to authenticated
  with check (owner_id = auth.uid());
create policy "owner updates own tokens" on public.push_tokens for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "owner removes own tokens" on public.push_tokens for delete to authenticated
  using (owner_id = auth.uid());

grant select, insert, update, delete on table public.push_tokens to authenticated;
grant select, delete on table public.push_tokens to service_role;

-- 2) How many times a scheduled post has been tried (it is tried up to 3 times).
alter table public.posts add column if not exists attempts int not null default 0;
