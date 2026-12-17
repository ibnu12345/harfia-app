-- Harfia Social: Pertemanan & Chat Real-time

-- Izinkan pengguna yang sudah login melihat nama & XP pengguna lain untuk fitur Tambah Teman & Liga
drop policy if exists "harfia_profiles_select_own" on public.harfia_profiles;
drop policy if exists "harfia_profiles_select_authenticated" on public.harfia_profiles;
create policy "harfia_profiles_select_authenticated" on public.harfia_profiles
  for select to authenticated using (true);

create table if not exists public.harfia_friendships (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  friend_id uuid not null references auth.users(id) on delete cascade,
  friend_name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, friend_id)
);

create index if not exists idx_harfia_friendships_user on public.harfia_friendships(user_id);

alter table public.harfia_friendships enable row level security;

drop policy if exists "harfia_friendships_all_own" on public.harfia_friendships;
create policy "harfia_friendships_all_own" on public.harfia_friendships
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table if not exists public.harfia_messages (
  id bigint generated always as identity primary key,
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null,
  recipient_id uuid references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_harfia_messages_created on public.harfia_messages(created_at desc);
create index if not exists idx_harfia_messages_pair on public.harfia_messages(sender_id, recipient_id);

alter table public.harfia_messages enable row level security;

drop policy if exists "harfia_messages_select_own_or_public" on public.harfia_messages;
create policy "harfia_messages_select_own_or_public" on public.harfia_messages
  for select to authenticated
  using (
    recipient_id is null
    or (select auth.uid()) = sender_id
    or (select auth.uid()) = recipient_id
  );

drop policy if exists "harfia_messages_insert_own" on public.harfia_messages;
create policy "harfia_messages_insert_own" on public.harfia_messages
  for insert to authenticated
  with check ((select auth.uid()) = sender_id);

-- Aktifkan Realtime untuk tabel pesan
alter publication supabase_realtime add table public.harfia_messages;
