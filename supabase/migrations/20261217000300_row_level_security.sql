-- Row-level security: users can read what is public or theirs, and change only their own rows.
-- Policies are dropped and recreated so this file can be re-run safely.

alter table public.profiles enable row level security;
alter table public.stories enable row level security;
alter table public.characters enable row level security;
alter table public.story_likes enable row level security;
alter table public.saved_stories enable row level security;

-- profiles ------------------------------------------------------------------
drop policy if exists "profiles are readable by everyone" on public.profiles;
create policy "profiles are readable by everyone"
  on public.profiles for select
  using (true);

drop policy if exists "users insert their own profile" on public.profiles;
create policy "users insert their own profile"
  on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));

drop policy if exists "users update their own profile" on public.profiles;
create policy "users update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- stories -------------------------------------------------------------------
drop policy if exists "public or own stories are readable" on public.stories;
create policy "public or own stories are readable"
  on public.stories for select
  using (is_public or owner = (select auth.uid()));

drop policy if exists "users create their own stories" on public.stories;
create policy "users create their own stories"
  on public.stories for insert to authenticated
  with check (owner = (select auth.uid()));

drop policy if exists "owners update their stories" on public.stories;
create policy "owners update their stories"
  on public.stories for update to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

drop policy if exists "owners delete their stories" on public.stories;
create policy "owners delete their stories"
  on public.stories for delete to authenticated
  using (owner = (select auth.uid()));

-- Counters are written only by triggers and increment_story_view, never by clients.
revoke insert, update on public.stories from anon, authenticated;
grant insert (name, description, cover, is_public, owner) on public.stories to authenticated;
grant update (name, description, cover, is_public) on public.stories to authenticated;

-- characters: follow the visibility and ownership of their story -----------
drop policy if exists "characters of visible stories are readable" on public.characters;
create policy "characters of visible stories are readable"
  on public.characters for select
  using (exists (
    select 1 from public.stories s
    where s.id = story_id and (s.is_public or s.owner = (select auth.uid()))
  ));

drop policy if exists "story owners manage characters" on public.characters;
create policy "story owners manage characters"
  on public.characters for all to authenticated
  using (exists (
    select 1 from public.stories s
    where s.id = story_id and s.owner = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.stories s
    where s.id = story_id and s.owner = (select auth.uid())
  ));

-- likes and saves: your own rows, only on stories you can see ---------------
drop policy if exists "users read their own likes" on public.story_likes;
create policy "users read their own likes"
  on public.story_likes for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "users like visible stories" on public.story_likes;
create policy "users like visible stories"
  on public.story_likes for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.stories s
                where s.id = story_id and (s.is_public or s.owner = (select auth.uid())))
  );

drop policy if exists "users remove their own likes" on public.story_likes;
create policy "users remove their own likes"
  on public.story_likes for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "users read their own saves" on public.saved_stories;
create policy "users read their own saves"
  on public.saved_stories for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "users save visible stories" on public.saved_stories;
create policy "users save visible stories"
  on public.saved_stories for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.stories s
                where s.id = story_id and (s.is_public or s.owner = (select auth.uid())))
  );

drop policy if exists "users remove their own saves" on public.saved_stories;
create policy "users remove their own saves"
  on public.saved_stories for delete to authenticated
  using (user_id = (select auth.uid()));

-- storage: anyone can read images and avatars; users write only under their own folder
insert into storage.buckets (id, name, public)
values ('images', 'images', false), ('avatars', 'avatars', false)
on conflict (id) do nothing;

drop policy if exists "images and avatars are readable" on storage.objects;
create policy "images and avatars are readable"
  on storage.objects for select
  using (bucket_id in ('images', 'avatars'));

drop policy if exists "users upload to their own folder" on storage.objects;
create policy "users upload to their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('images', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "users manage files in their own folder" on storage.objects;
create policy "users manage files in their own folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('images', 'avatars')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
