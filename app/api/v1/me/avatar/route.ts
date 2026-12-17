import { requireUser } from "@/lib/api/auth";
import { ApiError, ok, route } from "@/lib/api/http";
import { getProfile, saveProfile } from "@/lib/api/profiles";
import { readImageUpload, uploadToUserFolder } from "@/lib/api/storage";

/** POST /api/v1/me/avatar — multipart upload (field `file`) of a new avatar. Returns the profile. */
export const POST = route(async (req) => {
  const { supabase, user } = await requireUser(req);
  const form = await req.formData().catch(() => {
    throw new ApiError(400, "invalid_form", "Send the image as multipart/form-data in a field named file.");
  });
  const file = await readImageUpload(form);
  const path = await uploadToUserFolder(supabase, "avatars", user.id, "avatar", file, file.type);
  await saveProfile(supabase, user, { avatar_url: path });
  return ok(await getProfile(supabase, user));
});
