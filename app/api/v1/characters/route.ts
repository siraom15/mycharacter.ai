import { getContext } from "@/lib/api/auth";
import { ok, readQuery, route } from "@/lib/api/http";
import { galleryQuery } from "@/lib/api/schemas";
import { listPublicCharacters } from "@/lib/api/gallery";

/**
 * GET /api/v1/characters — the gallery: characters from public stories, newest first.
 * Query: q (name), style, limit, offset.
 */
export const GET = route(async (req) => {
  const { supabase } = await getContext(req);
  const { data, meta } = await listPublicCharacters(supabase, readQuery(req, galleryQuery));
  return ok(data, { meta });
});
