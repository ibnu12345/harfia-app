-- Harfia Duolingo Plus (13 Fitur Lengkap)
alter table public.harfia_profiles
  add column if not exists daily_goal_xp integer not null default 50,
  add column if not exists active_dates text[] not null default array[]::text[],
  add column if not exists legendary_levels integer[] not null default array[]::integer[],
  add column if not exists mistakes_ids text[] not null default array[]::text[],
  add column if not exists xp_boost_until timestamptz;
