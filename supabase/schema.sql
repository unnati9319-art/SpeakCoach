-- Run this SQL once in your Supabase project's SQL Editor.
-- It creates user profiles (with name, email, phone) and practice_sessions
-- with Row Level Security so each user can only access their own records.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Automatically populate public.profiles when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do update
  set
    name = excluded.name,
    email = excluded.email,
    phone = excluded.phone,
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null,
  category text not null default 'Impromptu',
  prep_time integer not null default 60,
  speak_duration integer not null default 0,
  transcript text not null default '',
  word_count integer not null default 0,
  wpm integer not null default 0,
  pause_count integer not null default 0,
  long_pause_count integer not null default 0,
  longest_pause_sec numeric(6, 1) not null default 0,
  filler_count integer not null default 0,
  fillers_per_minute numeric(6, 1) not null default 0,
  filler_breakdown jsonb not null default '[]'::jsonb,
  fluency_score integer not null default 0,
  clarity_score integer not null default 0,
  feedback jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists practice_sessions_user_created_idx
  on public.practice_sessions (user_id, created_at desc);

alter table public.practice_sessions enable row level security;

drop policy if exists "Users can view own practice sessions" on public.practice_sessions;
create policy "Users can view own practice sessions"
  on public.practice_sessions
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own practice sessions" on public.practice_sessions;
create policy "Users can insert own practice sessions"
  on public.practice_sessions
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own practice sessions" on public.practice_sessions;
create policy "Users can delete own practice sessions"
  on public.practice_sessions
  for delete
  using (auth.uid() = user_id);

-- Ensure API roles have table privileges on newly created tables
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update on table public.profiles to authenticated, service_role;
grant select, insert, delete on table public.practice_sessions to authenticated, service_role;
