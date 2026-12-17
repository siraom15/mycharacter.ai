import { requireUser } from "@/lib/api/auth";
import { ok, readJson, route } from "@/lib/api/http";
import { characterGenerate } from "@/lib/api/schemas";
import { resolveUrl, uploadToUserFolder } from "@/lib/api/storage";
import { generateCharacterImage } from "@/lib/image";
import type { GeneratedImage } from "@/interface";

export const maxDuration = 60;

/**
 * POST /api/v1/characters/generate — generate a character image from a prompt.
 * The image is stored in the caller's folder; pass the returned image_path to
 * POST /api/v1/stories/:id/characters to save it as a character.
 */
export const POST = route(async (req) => {
  const { supabase, user } = await requireUser(req);
  const { prompt } = await readJson(req, characterGenerate);
  const image = await generateCharacterImage(prompt);
  const image_path = await uploadToUserFolder(
    supabase,
    "images",
    user.id,
    "generated",
    new Blob([image.bytes], { type: image.contentType }),
    image.contentType,
  );
  const result: GeneratedImage = {
    image_path,
    image_url: (await resolveUrl(supabase, "images", image_path)) ?? "",
  };
  return ok(result, { status: 201 });
});
