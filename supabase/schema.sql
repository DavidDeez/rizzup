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

-- 5. Opt-In Peer Tracking (Strictly aggregate stats only — zero private notes or names)
create table if not exists public.peer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  share_code text not null unique,
  display_name text not null,
  sharing_enabled boolean not null default false,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  today_count integer not null default 0,
  daily_quota integer not null default 2,
  total_approaches integer not null default 0,
  level integer not null default 1,
  total_xp integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.peer_follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references auth.users(id) on delete cascade,
  target_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (follower_id, target_user_id)
);

create index if not exists idx_peer_follows_follower on public.peer_follows(follower_id);

alter table public.peer_profiles enable row level security;
alter table public.peer_follows enable row level security;

drop policy if exists "Users manage own peer profile" on public.peer_profiles;
create policy "Users manage own peer profile"
  on public.peer_profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Followers can read opted-in peer stats" on public.peer_profiles;
create policy "Followers can read opted-in peer stats"
  on public.peer_profiles for select
  using (
    sharing_enabled = true
    and exists (
      select 1 from public.peer_follows pf
      where pf.follower_id = auth.uid()
        and pf.target_user_id = peer_profiles.user_id
    )
  );

drop policy if exists "Users manage own peer follows" on public.peer_follows;
create policy "Users manage own peer follows"
  on public.peer_follows for all
  using (auth.uid() = follower_id)
  with check (auth.uid() = follower_id);

-- Safe RPC: follow a friend only if you have their exact share code AND they opted in
create or replace function public.follow_peer_by_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_target uuid;
  v_name text;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'error', 'Please log in first.');
  end if;

  select user_id, display_name
    into v_target, v_name
  from public.peer_profiles
  where upper(share_code) = upper(trim(p_code))
    and sharing_enabled = true
  limit 1;

  if v_target is null then
    return jsonb_build_object('ok', false, 'error', 'Invalid code or friend has sharing turned off.');
  end if;

  if v_target = auth.uid() then
    return jsonb_build_object('ok', false, 'error', 'That is your own share code.');
  end if;

  insert into public.peer_follows (follower_id, target_user_id)
  values (auth.uid(), v_target)
  on conflict (follower_id, target_user_id) do nothing;

  return jsonb_build_object('ok', true, 'name', v_name);
end;
$$;

-- 6. Peer Spot Signals ("Pull Up" location pings, 1-10 spot ratings, and quick replies)
create table if not exists public.peer_signals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null,
  location_name text not null,
  note text,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);

create table if not exists public.peer_signal_ratings (
  id uuid primary key default gen_random_uuid(),
  signal_id uuid not null references public.peer_signals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 10),
  created_at timestamptz not null default now(),
  unique (signal_id, user_id)
);

create table if not exists public.peer_signal_replies (
  id uuid primary key default gen_random_uuid(),
  signal_id uuid not null references public.peer_signals(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_peer_signals_created on public.peer_signals(created_at desc);
create index if not exists idx_peer_signal_ratings_signal on public.peer_signal_ratings(signal_id);
create index if not exists idx_peer_signal_replies_signal on public.peer_signal_replies(signal_id);

alter table public.peer_signals enable row level security;
alter table public.peer_signal_ratings enable row level security;
alter table public.peer_signal_replies enable row level security;

drop policy if exists "Users read own and followed peers signals" on public.peer_signals;
create policy "Users read own and followed peers signals"
  on public.peer_signals for select
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.peer_follows pf
      where pf.follower_id = auth.uid()
        and pf.target_user_id = peer_signals.user_id
    )
  );

drop policy if exists "Users create and delete own signals" on public.peer_signals;
create policy "Users create and delete own signals"
  on public.peer_signals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Visible peer ratings read" on public.peer_signal_ratings;
create policy "Visible peer ratings read"
  on public.peer_signal_ratings for select
  using (
    exists (
      select 1 from public.peer_signals ps
      where ps.id = peer_signal_ratings.signal_id
        and (
          ps.user_id = auth.uid()
          or exists (
            select 1 from public.peer_follows pf
            where pf.follower_id = auth.uid()
              and pf.target_user_id = ps.user_id
          )
        )
    )
  );

drop policy if exists "Users upsert own signal ratings" on public.peer_signal_ratings;
create policy "Users upsert own signal ratings"
  on public.peer_signal_ratings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Visible peer replies read" on public.peer_signal_replies;
create policy "Visible peer replies read"
  on public.peer_signal_replies for select
  using (
    exists (
      select 1 from public.peer_signals ps
      where ps.id = peer_signal_replies.signal_id
        and (
          ps.user_id = auth.uid()
          or exists (
            select 1 from public.peer_follows pf
            where pf.follower_id = auth.uid()
              and pf.target_user_id = ps.user_id
          )
        )
    )
  );

drop policy if exists "Users post and delete own replies" on public.peer_signal_replies;
create policy "Users post and delete own replies"
  on public.peer_signal_replies for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
