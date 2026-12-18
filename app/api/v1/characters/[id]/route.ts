import { requireUser } from "@/lib/api/auth";
import { ApiError, fromSupabase, noContent, notFound, route } from "@/lib/api/http";
import { idParam } from "@/lib/api/schemas";
import { forgetSignedUrl, isOwnPath } from "@/lib/api/storage";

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
  const cover = character.cover as string | null;
  if (cover && isOwnPath(user.id, cover)) {
    forgetSignedUrl("images", cover);
    const { error: storageError } = await supabase.storage.from("images").remove([cover]);
    if (storageError) console.warn("[api] could not remove character image", storageError.message);
  }
  return noContent();
});
