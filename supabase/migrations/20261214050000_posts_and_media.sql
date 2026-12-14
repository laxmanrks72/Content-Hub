-- Posting from the app (weeks 10–11, started early).
-- 1) posts: a log of every post sent to Facebook / Instagram. Written by the meta-publish function.
-- 2) post-media: a public Storage bucket for photos. Instagram needs a public https URL to the photo.

create table if not exists public.posts (
  id               uuid primary key default gen_random_uuid(),
  business_id      uuid not null references public.businesses (id) on delete cascade,
  owner_id         uuid not null references auth.users (id) on delete cascade,
  account_id       uuid references public.social_accounts (id) on delete set null,
  platform         text not null check (platform in ('facebook', 'instagram')),
  message          text not null default '',
  image_url        text,
  status           text not null default 'publishing' check (status in ('publishing', 'published', 'failed')),
  external_post_id text,
  error            text,
  created_at       timestamptz not null default now(),
  published_at     timestamptz
);
create index if not exists posts_business_created on public.posts (business_id, created_at desc);

alter table public.posts enable row level security;
create policy "owner reads own posts" on public.posts for select to authenticated using (owner_id = auth.uid());

grant select on table public.posts to authenticated;
grant select, insert, update, delete on table public.posts to service_role;
revoke all on table public.posts from anon;

-- Photos: anyone with the link can view (Facebook/Instagram must fetch them),
-- but a signed-in person can only upload into their own folder: <user id>/<file>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-media', 'post-media', true, 8388608, array['image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "upload own post media" on storage.objects for insert to authenticated
  with check (bucket_id = 'post-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own post media" on storage.objects for delete to authenticated
  using (bucket_id = 'post-media' and (storage.foldername(name))[1] = auth.uid()::text);
