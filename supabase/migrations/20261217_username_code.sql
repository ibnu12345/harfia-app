-- Tambah kolom username unik & harfia_code (ID pendek seperti HRF-1234) di harfia_profiles

alter table public.harfia_profiles
  add column if not exists username text,
  add column if not exists harfia_code text;

-- Isi username & harfia_code otomatis untuk akun yang sudah ada jika masih kosong
update public.harfia_profiles
set
  username = coalesce(
    username,
    lower(regexp_replace(display_name, '[^a-zA-Z0-9]', '', 'g')) || '_' || substr(replace(id::text, '-', ''), 1, 4)
  ),
  harfia_code = coalesce(
    harfia_code,
    'HRF-' || upper(substr(replace(id::text, '-', ''), 1, 4))
  )
where username is null or harfia_code is null;

-- Pastikan unik
create unique index if not exists idx_harfia_profiles_username_unique
  on public.harfia_profiles (lower(username));
create unique index if not exists idx_harfia_profiles_code_unique
  on public.harfia_profiles (harfia_code);

-- Perbarui trigger user baru agar langsung punya username & harfia_code unik
create or replace function public.handle_new_harfia_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  base_name text;
  clean_base text;
  short_id text;
begin
  base_name := coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1), 'sahabat');
  clean_base := lower(regexp_replace(base_name, '[^a-zA-Z0-9]', '', 'g'));
  if length(clean_base) < 3 then
    clean_base := 'harfia';
  end if;
  short_id := substr(replace(new.id::text, '-', ''), 1, 4);

  insert into public.harfia_profiles (id, display_name, username, harfia_code)
  values (
    new.id,
    base_name,
    clean_base || '_' || short_id,
    'HRF-' || upper(short_id)
  )
  on conflict (id) do nothing;

  insert into public.harfia_level_progress (user_id, level_id, status)
  values (new.id, 1, 'unlocked')
  on conflict (user_id, level_id) do nothing;

  return new;
end;
$$;
