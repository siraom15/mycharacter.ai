import { getContext, requireUser } from "@/lib/api/auth";
import { ApiError, fromSupabase, noContent, ok, readJson, route } from "@/lib/api/http";
import { idParam, storyUpdate } from "@/lib/api/schemas";
import { assertStoryOwner, getStoryDetail } from "@/lib/api/stories";

type Params = { id: string };

/** GET /api/v1/stories/:id — one story with its characters and the caller's like/save state. */
export const GET = route<Params>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase, user } = await getContext(req);
  return ok(await getStoryDetail(supabase, id, user?.id ?? null));
});

/** PATCH /api/v1/stories/:id — change name, description or visibility (owner only). */
export const PATCH = route<Params>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase, user } = await requireUser(req);
  const input = await readJson(req, storyUpdate);
  await assertStoryOwner(supabase, id, user.id);
  const { error } = await supabase.from("stories").update(input).eq("id", id);
  if (error) throw fromSupabase(error, "Story");
  return ok(await getStoryDetail(supabase, id, user.id));
});

/** DELETE /api/v1/stories/:id — delete a story and its characters (owner only). */
export const DELETE = route<Params>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase, user } = await requireUser(req);
  await assertStoryOwner(supabase, id, user.id);
  const { data, error } = await supabase.from("stories").delete().eq("id", id).select("id");
  if (error) throw fromSupabase(error, "Story");
  if (!data?.length) throw new ApiError(403, "forbidden", "Only the story's creator can delete it.");
  return noContent();
});
