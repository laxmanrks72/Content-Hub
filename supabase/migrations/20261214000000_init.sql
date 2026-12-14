-- Content Hub: first schema (week 1-2).
-- Run once in Supabase Dashboard > SQL Editor (or with `supabase db push`).

-- ---------- profiles: one row per signed-in person ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  phone       text,
  full_name   text,
  lang        text not null default 'ne' check (lang in ('ne', 'en')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: update own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Create a profile automatically when a new user signs up (phone OTP or Google).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, phone)
  values (new.id, new.phone)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- businesses: the business a person posts for ----------
create table if not exists public.businesses (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name        text not null default '',
  type        text not null check (type in (
                'shop', 'restaurant', 'salon', 'pharmacy', 'dairy', 'farm',
                'school', 'hotel', 'bank', 'creator', 'app', 'other')),
  mode        text not null default 'business' check (mode in ('simple', 'business', 'creator', 'enterprise')),
  district    text,
  phone       text,
  brand       jsonb not null default '{}'::jsonb,   -- colours, logo path, fonts
  rhythm      jsonb not null default '{}'::jsonb,   -- posts per week, best days
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists businesses_owner_idx on public.businesses (owner_id);

alter table public.businesses enable row level security;

create policy "businesses: read own" on public.businesses
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "businesses: insert own" on public.businesses
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "businesses: update own" on public.businesses
  for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "businesses: delete own" on public.businesses
  for delete to authenticated using ((select auth.uid()) = owner_id);

-- ---------- keep updated_at fresh ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists businesses_touch on public.businesses;
create trigger businesses_touch before update on public.businesses
  for each row execute function public.touch_updated_at();
