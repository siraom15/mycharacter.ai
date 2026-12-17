-- Supabase's default privileges grant EXECUTE on new public functions to anon directly,
-- so `revoke ... from public` in earlier migrations didn't remove it. The functions
-- already refuse callers without a session; this makes the grants match that.

revoke execute on function public.reserve_generation(text, text, text, text, bigint, integer) from anon;
revoke execute on function public.complete_generation(uuid, text) from anon;
revoke execute on function public.fail_generation(uuid) from anon;

-- Trigger functions are never called directly. (Postgres checks EXECUTE only when a
-- trigger is created, not when it fires, so the triggers keep working.)
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.sync_story_likes() from public, anon, authenticated;
