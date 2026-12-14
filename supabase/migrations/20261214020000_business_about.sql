-- Week 3: one line about the business (AI uses it when writing posts).
alter table public.businesses add column if not exists about text check (char_length(about) <= 160);
