-- Real likes, saved stories and atomic view counting.
-- stories.likes is kept as a cached counter, maintained by triggers only.

create table if not exists public.story_likes (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  story_id uuid not null references public.stories (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, story_id)
);

create table if not exists public.saved_stories (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  story_id uuid not null references public.stories (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, story_id)
);

create index if not exists story_likes_story_idx on public.story_likes (story_id);
create index if not exists saved_stories_story_idx on public.saved_stories (story_id);

-- Keep stories.likes in step with story_likes.
create or replace function public.sync_story_likes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.stories set likes = likes + 1 where id = new.story_id;
  elsif tg_op = 'DELETE' then
    update public.stories set likes = greatest(likes - 1, 0) where id = old.story_id;
  end if;
  return null;
end;
$$;

drop trigger if exists story_likes_sync on public.story_likes;
create trigger story_likes_sync
  after insert or delete on public.story_likes
  for each row execute function public.sync_story_likes();

-- Count a view in one statement, only for a story the caller can see.
-- Returns the new view count, or null when the story is not visible.
create or replace function public.increment_story_view(p_story_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_views integer;
begin
  update public.stories
     set views = views + 1
   where id = p_story_id
     and (is_public or owner = auth.uid())
  returning views into new_views;
  return new_views;
end;
$$;

revoke all on function public.increment_story_view(uuid) from public;
grant execute on function public.increment_story_view(uuid) to anon, authenticated;
