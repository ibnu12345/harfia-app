-- Harfia Database Schema (Tahap 2)
-- Menyimpan profil, progres level, XP, Streak, Hearts, Permata, Kostum Maskot, Lencana, dan Liga.

create table if not exists public.harfia_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Sahabat Harfia',
  xp integer not null default 0,
  streak integer not null default 1,
  streak_freeze integer not null default 1,
  last_active_date date default current_date,
  hearts integer not null default 5,
  gems integer not null default 50,
  league text not null default 'Liga Awan',
  equipped_accessories jsonb not null default '{"peci": true, "glasses": false, "lantern": false}'::jsonb,
  unlocked_accessories text[] not null default array['peci']::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.harfia_level_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  level_id integer not null,
  status text not null default 'unlocked',
  stars integer not null default 0,
  chest_opened boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, level_id)
);

create table if not exists public.harfia_badges (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_code text not null,
  earned_at timestamptz not null default now(),
  unique (user_id, badge_code)
);

create table if not exists public.harfia_friends_quests (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  partner_name text not null,
  target_xp integer not null default 100,
  partner_xp integer not null default 35,
  week_start date not null default date_trunc('week', now())::date,
  created_at timestamptz not null default now()
);

-- Indexes for foreign keys
create index if not exists idx_harfia_level_progress_user on public.harfia_level_progress(user_id);
create index if not exists idx_harfia_badges_user on public.harfia_badges(user_id);
create index if not exists idx_harfia_friends_quests_user on public.harfia_friends_quests(user_id);

-- Row Level Security (RLS)
alter table public.harfia_profiles enable row level security;
alter table public.harfia_level_progress enable row level security;
alter table public.harfia_badges enable row level security;
alter table public.harfia_friends_quests enable row level security;

-- Policies: Users can only read and update their own rows
drop policy if exists "harfia_profiles_select_own" on public.harfia_profiles;
create policy "harfia_profiles_select_own" on public.harfia_profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "harfia_profiles_insert_own" on public.harfia_profiles;
create policy "harfia_profiles_insert_own" on public.harfia_profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "harfia_profiles_update_own" on public.harfia_profiles;
create policy "harfia_profiles_update_own" on public.harfia_profiles
  for update to authenticated using ((select auth.uid()) = id);

drop policy if exists "harfia_level_progress_all_own" on public.harfia_level_progress;
create policy "harfia_level_progress_all_own" on public.harfia_level_progress
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "harfia_badges_all_own" on public.harfia_badges;
create policy "harfia_badges_all_own" on public.harfia_badges
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "harfia_friends_quests_all_own" on public.harfia_friends_quests;
create policy "harfia_friends_quests_all_own" on public.harfia_friends_quests
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Auto-create profile when new user registers
create or replace function public.handle_new_harfia_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.harfia_profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1), 'Sahabat Harfia')
  )
  on conflict (id) do nothing;

  insert into public.harfia_level_progress (user_id, level_id, status)
  values (new.id, 1, 'unlocked')
  on conflict (user_id, level_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_harfia on auth.users;
create trigger on_auth_user_created_harfia
  after insert on auth.users
  for each row execute procedure public.handle_new_harfia_user();
