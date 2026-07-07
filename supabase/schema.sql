-- ============================================================
-- EaseCal — Supabase schema (no RLS)
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor).
-- ============================================================

-- 1) Feedback
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.feedback to anon, authenticated;
grant all on public.feedback to service_role;

-- 2) Daily entries
create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  calories_eaten int default 0,
  walked_km numeric(6,2) default 0,
  ran_km numeric(6,2) default 0,
  notes text,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);
grant select, insert, update, delete on public.entries to anon, authenticated;
grant all on public.entries to service_role;

-- 3) Weight log
create table if not exists public.weights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  weight_kg numeric(5,2) not null,
  recorded_at timestamptz not null default now()
);
grant select, insert, update, delete on public.weights to anon, authenticated;
grant all on public.weights to service_role;

-- 4) AI food scans
create table if not exists public.food_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  food_name text not null,
  calories int not null,
  scanned_at timestamptz not null default now()
);
grant select, insert, update, delete on public.food_scans to anon, authenticated;
grant all on public.food_scans to service_role;

-- Indexes
create index if not exists entries_user_date_idx on public.entries(user_id, date desc);
create index if not exists weights_user_time_idx on public.weights(user_id, recorded_at desc);
create index if not exists scans_user_time_idx on public.food_scans(user_id, scanned_at desc);