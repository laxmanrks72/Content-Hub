-- Weeks 4-5: connected Facebook Pages and Instagram accounts.
-- Tokens are written only by the meta-callback Edge Function (service role), encrypted with
-- AES-GCM. The app can read everything except the token, and can delete (disconnect) its own rows.

create table if not exists public.social_accounts (
  id               uuid primary key default gen_random_uuid(),
  business_id      uuid not null references public.businesses (id) on delete cascade,
  owner_id         uuid not null references auth.users (id) on delete cascade,
  platform         text not null check (platform in ('facebook', 'instagram')),
  external_id      text not null,          -- Page id or Instagram business account id
  page_id          text not null,          -- the Facebook Page this account belongs to
  name             text not null default '',
  username         text,                   -- Instagram @username
  picture_url      text,
  token_encrypted  text not null,          -- Page access token, AES-GCM, never sent to the app
  scopes           text[] not null default '{}',
  status           text not null default 'active' check (status in ('active', 'expired', 'revoked')),
  connected_at     timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (business_id, platform, external_id)
);

create index if not exists social_accounts_owner_idx on public.social_accounts (owner_id);

alter table public.social_accounts enable row level security;

create policy "social_accounts: read own" on public.social_accounts
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "social_accounts: delete own" on public.social_accounts
  for delete to authenticated using ((select auth.uid()) = owner_id);

-- Column-level grant: the token column is NOT readable from the app.
grant select (id, business_id, owner_id, platform, external_id, page_id, name, username, picture_url, scopes, status, connected_at, updated_at)
  on table public.social_accounts to authenticated;
grant delete on table public.social_accounts to authenticated;
revoke all on table public.social_accounts from anon;

drop trigger if exists social_accounts_touch on public.social_accounts;
create trigger social_accounts_touch before update on public.social_accounts
  for each row execute function public.touch_updated_at();
