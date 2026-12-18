import type { SupabaseClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/api/auth";
import { pictureFields } from "@/lib/api/generations";
import { ApiError, fromSupabase, noContent, notFound, ok, readJson, route } from "@/lib/api/http";
import { characterUpdate, idParam } from "@/lib/api/schemas";
import { CHARACTER_SELECT, toCharacters, type CharacterRow } from "@/lib/api/stories";
import { forgetSignedUrl, isOwnPath } from "@/lib/api/storage";

/** Delete an image nothing shows any more, if it is in the caller's own folder. Best effort. */
async function removeImage(supabase: SupabaseClient, userId: string, path: string) {
  if (!isOwnPath(userId, path)) return;
  // The same picture may still be used by another character.
  const { count, error: countError } = await supabase
    .from("characters")
    .select("id", { count: "exact", head: true })
    .eq("cover", path);
  if (countError || count) return;
  forgetSignedUrl("images", path);
  const { error } = await supabase.storage.from("images").remove([path]);
  if (error) console.warn("[api] could not remove character image", error.message);
}

/**
 * PATCH /api/v1/characters/:id — change the name, description or note (story owner only), or send
 * a generation_id to set or replace the picture. A replaced picture is removed from storage.
 */
export const PATCH = route<{ id: string }>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase, user } = await requireUser(req);
  const { generation_id, ...changes } = await readJson(req, characterUpdate);

  const { data: character, error: readError } = await supabase
    .from("characters")
    .select("id, cover, stories!inner(owner)")
    .eq("id", id)
    .maybeSingle();
  if (readError) throw fromSupabase(readError, "Character");
  if (!character) throw notFound("Character");
  if ((character.stories as unknown as { owner: string }).owner !== user.id) {
    throw new ApiError(403, "forbidden", "Only the story's creator can change its characters.");
  }

  const picture = generation_id ? await pictureFields(supabase, generation_id) : null;
  let query = supabase.from("characters").update({ ...changes, ...picture?.fields }).eq("id", id);
  const before = character.cover as string | null;
  // Only if the picture is still the one read above, so two requests at once can't orphan one.
  if (picture) query = before === null ? query.is("cover", null) : query.eq("cover", before);
  const { data, error } = await query.select(CHARACTER_SELECT).maybeSingle();
  if (error) throw fromSupabase(error, "Character");
  if (!data) throw new ApiError(409, "conflict", "The picture was changed somewhere else. Reload and try again.");
  if (picture && before && before !== picture.fields.cover) await removeImage(supabase, user.id, before);
  const [updated] = await toCharacters(supabase, [data as CharacterRow]);
  return ok(updated);
});

/**
 * DELETE /api/v1/characters/:id — remove a character from its story (story owner only).
 * Its image is removed from storage when it sits in the caller's own folder.
 */
export const DELETE = route<{ id: string }>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase, user } = await requireUser(req);

  const { data: character, error } = await supabase
    .from("characters")
    .select("id, cover, stories!inner(owner)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw fromSupabase(error, "Character");
  if (!character) throw notFound("Character");
  const owner = (character.stories as unknown as { owner: string }).owner;
  if (owner !== user.id) throw new ApiError(403, "forbidden", "Only the story's creator can remove its characters.");

  const { data: deleted, error: deleteError } = await supabase.from("characters").delete().eq("id", id).select("id");
  if (deleteError) throw fromSupabase(deleteError, "Character");
  if (!deleted?.length) throw new ApiError(403, "forbidden", "Only the story's creator can remove its characters.");

  // Best effort: the character is gone either way.
  if (character.cover) await removeImage(supabase, user.id, character.cover as string);
  return noContent();
});
