-- Onboarding: remember when someone finished (or skipped) the welcome flow.
alter table public.profiles add column if not exists onboarded_at timestamptz;

-- People who already set a username have effectively onboarded; don't send them through it.
update public.profiles set onboarded_at = coalesce(updated_at, now())
 where onboarded_at is null and username is not null;

-- Character gallery: newest characters first.
create index if not exists characters_created_idx on public.characters (created_at desc);
