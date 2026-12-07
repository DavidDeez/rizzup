-- RIZZUP Production Schema (Normalized Tables + Row Level Security + Web Push)
-- Run this in Supabase SQL Editor: https://supabase.com/dashboard/project/rmenbmvzquvzcfjbipoe/sql/new

-- 1. User Profiles & Settings
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  completed_challenge_dates text[] not null default '{}',
  celebrated_dates text[] not null default '{}',
  frozen_dates text[] not null default '{}',
  last_notified_slot text,
  longest_streak_record integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 2. People Tracker (Normalized)
create table if not exists public.people (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  avatar_color text not null,
  first_approached_date timestamptz not null,
  last_interaction_date timestamptz not null,
  where_met text,
  notes text,
  status text not null default 'approached',
  archived boolean not null default false,
  interactions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_people_user_id on public.people(user_id);

-- 3. Approaches Log (Normalized)
create table if not exists public.approaches (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  person_id text,
  person_name text,
  timestamp timestamptz not null,
  local_date text not null,
  location text,
  starter text,
  notes text,
  rating integer,
  outcome text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_approaches_user_date on public.approaches(user_id, local_date);

-- 4. Web Push Subscriptions (for background 4-hour reminders)
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  timezone_offset integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_push_subs_user_id on public.push_subscriptions(user_id);

-- Enable Row Level Security on all tables
alter table public.user_profiles enable row level security;
alter table public.people enable row level security;
alter table public.approaches enable row level security;
alter table public.push_subscriptions enable row level security;

-- RLS Policies (each user can only access their own rows)
drop policy if exists "Users manage own profile" on public.user_profiles;
create policy "Users manage own profile"
  on public.user_profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own people" on public.people;
create policy "Users manage own people"
  on public.people for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own approaches" on public.approaches;
create policy "Users manage own approaches"
  on public.approaches for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own push subscriptions" on public.push_subscriptions;
create policy "Users manage own push subscriptions"
  on public.push_subscriptions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
