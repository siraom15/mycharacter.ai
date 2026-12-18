import { getContext, requireUser } from "@/lib/api/auth";
import { ApiError, fromSupabase, noContent, ok, readJson, route } from "@/lib/api/http";
import { idParam, storyUpdate } from "@/lib/api/schemas";
import { assertStoryOwner, getStoryDetail } from "@/lib/api/stories";
import { forgetSignedUrl, isOwnPath } from "@/lib/api/storage";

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
  // Row-level security limits the update to the owner's story; only when nothing changed do we
  // look the story up, to tell "not found" from "not yours".
  const { data, error } = await supabase.from("stories").update(input).eq("id", id).select("id");
  if (error) throw fromSupabase(error, "Story");
  if (!data?.length) await assertStoryOwner(supabase, id, user.id);
  return ok(await getStoryDetail(supabase, id, user.id));
});

/** DELETE /api/v1/stories/:id — delete a story and its characters (owner only). */
export const DELETE = route<Params>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase, user } = await requireUser(req);
  // Note the story's images first: the rows go with the story (cascade), the files don't.
  const { data: files } = await supabase
    .from("stories")
    .select("cover, characters(cover)")
    .eq("id", id)
    .eq("owner", user.id)
    .maybeSingle();

  const { data, error } = await supabase.from("stories").delete().eq("id", id).select("id");
  if (error) throw fromSupabase(error, "Story");
  if (!data?.length) {
    await assertStoryOwner(supabase, id, user.id); // throws 404 or 403
    throw new ApiError(403, "forbidden", "Only the story's creator can delete it.");
  }

  // Best effort: remove the cover and character images from the owner's own folder.
  const row = files as { cover: string | null; characters: { cover: string | null }[] } | null;
  const paths = [row?.cover, ...(row?.characters ?? []).map((c) => c.cover)].filter(
    (p): p is string => !!p && isOwnPath(user.id, p),
  );
  if (paths.length) {
    paths.forEach((p) => forgetSignedUrl("images", p));
    const { error: storageError } = await supabase.storage.from("images").remove(paths);
    if (storageError) console.warn("[api] could not remove story images", storageError.message);
  }
  return noContent();
});
