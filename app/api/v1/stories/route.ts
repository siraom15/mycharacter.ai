import { getContext, requireUser } from "@/lib/api/auth";
import { fromSupabase, ok, readJson, readQuery, route } from "@/lib/api/http";
import { listQuery, storyCreate } from "@/lib/api/schemas";
import { getStoryDetail, listStories } from "@/lib/api/stories";

/** GET /api/v1/stories — public stories, newest first. Query: q, limit, offset. */
export const GET = route(async (req) => {
  const { supabase, user } = await getContext(req);
  const { data, meta } = await listStories(
    supabase,
    readQuery(req, listQuery),
    (q) => q.eq("is_public", true),
    "",
    user?.id ?? null,
  );
  return ok(data, { meta });
});

/** POST /api/v1/stories — create a story owned by the caller. */
export const POST = route(async (req) => {
  const { supabase, user } = await requireUser(req);
  const input = await readJson(req, storyCreate);
  const { data, error } = await supabase.from("stories").insert(input).select("id").single();
  if (error) throw fromSupabase(error, "Story");
  return ok(await getStoryDetail(supabase, data.id, user.id), { status: 201 });
});
