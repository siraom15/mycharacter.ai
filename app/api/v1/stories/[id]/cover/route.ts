import { requireUser } from "@/lib/api/auth";
import { ApiError, fromSupabase, ok, route } from "@/lib/api/http";
import { idParam } from "@/lib/api/schemas";
import { readImageUpload, resolveUrl, uploadToUserFolder } from "@/lib/api/storage";
import { assertStoryOwner } from "@/lib/api/stories";

/** POST /api/v1/stories/:id/cover — multipart upload (field `file`) of a new cover image (owner only). */
export const POST = route<{ id: string }>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase, user } = await requireUser(req);
  await assertStoryOwner(supabase, id, user.id);

  const form = await req.formData().catch(() => {
    throw new ApiError(400, "invalid_form", "Send the image as multipart/form-data in a field named file.");
  });
  const file = await readImageUpload(form);
  const path = await uploadToUserFolder(supabase, "images", user.id, "covers", file, file.type);

  const { error } = await supabase.from("stories").update({ cover: path }).eq("id", id);
  if (error) throw fromSupabase(error, "Story");
  return ok({ cover_url: await resolveUrl(supabase, "images", path) });
});
