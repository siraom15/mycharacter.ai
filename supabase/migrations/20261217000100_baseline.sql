-- Baseline schema for MyCharacter.AI.
-- Written to be safe on the existing project: every statement is idempotent,
-- so it creates what is missing and leaves existing tables and data alone.

create extension if not exists pgcrypto;

-- profiles: one row per auth user ------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  full_name text,
  website text,
  avatar_url text,
  updated_at timestamptz
);

alter table public.profiles add column if not exists username text;
alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists website text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists updated_at timestamptz;

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- stories -------------------------------------------------------------------
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null,
  description text not null default '',
  cover text,
  is_public boolean not null default false,
  likes integer not null default 0,
  views integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.stories add column if not exists description text not null default '';
alter table public.stories add column if not exists cover text;
alter table public.stories add column if not exists is_public boolean not null default false;
alter table public.stories add column if not exists likes integer not null default 0;
alter table public.stories add column if not exists views integer not null default 0;
alter table public.stories add column if not exists created_at timestamptz not null default now();
alter table public.stories alter column owner set default auth.uid();

create index if not exists stories_owner_idx on public.stories (owner);
create index if not exists stories_public_created_idx on public.stories (is_public, created_at desc);

-- characters ----------------------------------------------------------------
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories (id) on delete cascade,
  name text not null,
  prompt text not null default '',
  cover text,
  created_at timestamptz not null default now()
);

alter table public.characters add column if not exists prompt text not null default '';
alter table public.characters add column if not exists cover text;
alter table public.characters add column if not exists created_at timestamptz not null default now();

create index if not exists characters_story_idx on public.characters (story_id);
