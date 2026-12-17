import { getContext } from "@/lib/api/auth";
import { fromSupabase, notFound, ok, route } from "@/lib/api/http";
import { idParam } from "@/lib/api/schemas";

/** POST /api/v1/stories/:id/view — count one view, atomically. Returns { views }. */
export const POST = route<{ id: string }>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase } = await getContext(req);
  const { data, error } = await supabase.rpc("increment_story_view", { p_story_id: id });
  if (error) throw fromSupabase(error, "Story");
  if (data === null) throw notFound("Story");
  return ok({ views: data as number });
});
