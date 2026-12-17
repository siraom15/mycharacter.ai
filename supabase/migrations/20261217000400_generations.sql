-- Image generation records, a per-user daily limit, and generation metadata on characters.

create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  prompt text not null,
  style text,
  provider text not null,
  model text not null,
  seed bigint,
  image_path text,
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed')),
  created_at timestamptz not null default now()
);

create index if not exists generations_user_created_idx on public.generations (user_id, created_at desc);

alter table public.characters add column if not exists generation_id uuid references public.generations (id) on delete set null;
alter table public.characters add column if not exists style text;
alter table public.characters add column if not exists model text;
alter table public.characters add column if not exists seed bigint;

alter table public.generations enable row level security;

drop policy if exists "users read their own generations" on public.generations;
create policy "users read their own generations"
  on public.generations for select to authenticated
  using (user_id = (select auth.uid()));

-- Rows are written only through the functions below, never directly.
revoke insert, update, delete on public.generations from anon, authenticated;

-- Reserve a generation slot if the caller is under p_limit in the last 24 hours.
-- Failed generations don't count. A per-user advisory lock makes check-and-insert atomic,
-- so parallel requests can't exceed the limit. Returns the new row id (null when the
-- limit is reached) and how many generations remain after this one.
create or replace function public.reserve_generation(
  p_prompt text,
  p_style text,
  p_provider text,
  p_model text,
  p_seed bigint,
  p_limit integer
)
returns table (generation_id uuid, remaining integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  used integer;
  new_id uuid;
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(uid::text, 0));

  select count(*) into used
    from public.generations g
   where g.user_id = uid
     and g.status <> 'failed'
     and g.created_at > now() - interval '24 hours';

  if used >= p_limit then
    return query select null::uuid, 0;
    return;
  end if;

  insert into public.generations (user_id, prompt, style, provider, model, seed)
  values (uid, p_prompt, p_style, p_provider, p_model, p_seed)
  returning id into new_id;

  return query select new_id, greatest(p_limit - used - 1, 0);
end;
$$;

-- Mark a pending generation as finished. The image must be in the caller's own folder.
create or replace function public.complete_generation(p_id uuid, p_image_path text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_image_path is null or p_image_path not like auth.uid()::text || '/%' then
    raise exception 'image must be in your own folder' using errcode = '42501';
  end if;
  update public.generations
     set status = 'succeeded', image_path = p_image_path
   where id = p_id and user_id = auth.uid() and status = 'pending';
  return found;
end;
$$;

-- Mark a pending generation as failed, so it doesn't count toward the daily limit.
create or replace function public.fail_generation(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.generations
     set status = 'failed'
   where id = p_id and user_id = auth.uid() and status = 'pending';
  return found;
end;
$$;

revoke all on function public.reserve_generation(text, text, text, text, bigint, integer) from public;
revoke all on function public.complete_generation(uuid, text) from public;
revoke all on function public.fail_generation(uuid) from public;
grant execute on function public.reserve_generation(text, text, text, text, bigint, integer) to authenticated;
grant execute on function public.complete_generation(uuid, text) to authenticated;
grant execute on function public.fail_generation(uuid) to authenticated;
