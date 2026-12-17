import { getContext } from "@/lib/api/auth";
import { fromSupabase, ok, readQuery, route } from "@/lib/api/http";
import { galleryQuery } from "@/lib/api/schemas";
import { CHARACTER_SELECT, toCharacters, type CharacterRow } from "@/lib/api/stories";
import type { GalleryCharacter } from "@/interface";

type GalleryRow = CharacterRow & {
  stories: { id: string; name: string; profiles: { username: string | null } | null };
};

/**
 * GET /api/v1/characters — the gallery: characters from public stories, newest first.
 * Query: q (name), style, limit, offset.
 */
export const GET = route(async (req) => {
  const { supabase } = await getContext(req);
  const { q, style, limit, offset } = readQuery(req, galleryQuery);

  let query = supabase
    .from("characters")
    .select(`${CHARACTER_SELECT}, stories!inner(id, name, is_public, profiles!stories_owner_fkey(username))`, {
      count: "exact",
    })
    .eq("stories.is_public", true);
  if (style) query = query.eq("style", style);
  if (q) query = query.ilike("name", `%${q.replace(/[%_\\]/g, "\\$&")}%`);

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw fromSupabase(error, "Characters");

  const rows = (data ?? []) as unknown as GalleryRow[];
  const characters = await toCharacters(supabase, rows);
  const result: GalleryCharacter[] = characters.map((c, i) => ({
    ...c,
    story: { id: rows[i].stories.id, name: rows[i].stories.name },
    owner: { username: rows[i].stories.profiles?.username ?? null },
  }));
  return ok(result, { meta: { total: count ?? result.length, limit, offset } });
});
