create extension if not exists pgcrypto;

create table if not exists public.hayagriva_registrations (
  id uuid primary key default gen_random_uuid(),
  kid_name text not null,
  address text not null,
  phone_number text not null,
  registration_cost numeric(12,2) not null default 150,
  token_number text not null unique,
  created_at timestamptz default now(),
  is_verified boolean not null default false,
  verified_at timestamptz,
  verified_by text
);

alter table public.hayagriva_registrations
  add column if not exists is_verified boolean not null default false,
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by text;

create index if not exists hayagriva_registrations_created_at_idx
  on public.hayagriva_registrations (created_at desc);

create index if not exists hayagriva_registrations_phone_number_idx
  on public.hayagriva_registrations (phone_number);

alter table public.hayagriva_registrations enable row level security;

drop policy if exists "Allow public Hayagriva inserts" on public.hayagriva_registrations;
drop policy if exists "Allow public Hayagriva select" on public.hayagriva_registrations;

alter table public.hayagriva_registrations
  drop column if exists date_of_birth;

alter table public.hayagriva_registrations
  alter column registration_cost set default 150;

update public.hayagriva_registrations
set registration_cost = 150
where registration_cost is distinct from 150;

create sequence if not exists public.hayagriva_token_seq;

with ordered as (
  select id, row_number() over (order by created_at asc, id asc) as registration_number
  from public.hayagriva_registrations
)
update public.hayagriva_registrations r
set token_number = 'HS-' || lpad(ordered.registration_number::text, 4, '0')
from ordered
where r.id = ordered.id;

alter table public.hayagriva_registrations
  alter column token_number set default ('HS-' || lpad(nextval('public.hayagriva_token_seq')::text, 4, '0'));

do $$
declare
  registration_count bigint;
begin
  select count(*) into registration_count from public.hayagriva_registrations;
  if registration_count = 0 then
    perform setval('public.hayagriva_token_seq', 1, false);
  else
    perform setval('public.hayagriva_token_seq', registration_count, true);
  end if;
end $$;
