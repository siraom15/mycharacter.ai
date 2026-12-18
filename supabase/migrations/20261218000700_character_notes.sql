-- A note on a character: personality, backstory, anything worth remembering. It follows the
-- character's own row-level security, so whoever can see the character can read it.
alter table public.characters add column if not exists note text not null default '';
