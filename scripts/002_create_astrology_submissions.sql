create extension if not exists pgcrypto;

create table if not exists public.astrology_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mobile text,
  address text not null,
  tamil_month text not null,
  paksha text not null,
  tithi text not null,
  english_date text not null,
  acharryan text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  deleted_at timestamptz
);

alter table public.astrology_submissions
  add column if not exists deleted_at timestamptz;

alter table public.astrology_submissions
  add column if not exists mobile text;

create index if not exists astrology_submissions_created_at_idx
  on public.astrology_submissions (created_at desc);

create index if not exists astrology_submissions_deleted_at_idx
  on public.astrology_submissions (deleted_at);

create index if not exists astrology_submissions_mobile_idx
  on public.astrology_submissions (mobile);

alter table public.astrology_submissions enable row level security;

create policy "Allow public inserts" on public.astrology_submissions
  for insert
  with check (true);

create policy "Allow public select" on public.astrology_submissions
  for select
  using (true);
