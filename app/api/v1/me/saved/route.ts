import { requireUser } from "@/lib/api/auth";
import { ok, readQuery, route } from "@/lib/api/http";
import { listQuery } from "@/lib/api/schemas";
import { listStories } from "@/lib/api/stories";

/** GET /api/v1/me/saved — stories the caller has saved and can still see. */
export const GET = route(async (req) => {
  const { supabase, user } = await requireUser(req);
  const { data, meta } = await listStories(
    supabase,
    readQuery(req, listQuery),
    (q) => q.eq("saved_stories.user_id", user.id),
    "saved_stories!inner(user_id)",
    user.id,
  );
  return ok(data, { meta });
});
