import type { SupabaseClient } from "@supabase/supabase-js";
import type { GalleryCharacter, ListMeta } from "@/interface";
import { fromSupabase } from "./http";
import { CHARACTER_SELECT, toCharacters, type CharacterRow } from "./stories";

type GalleryRow = CharacterRow & {
  stories: { id: string; name: string; profiles: { username: string | null } | null };
};

export interface GalleryOptions {
  q?: string;
  style?: string;
  limit: number;
  offset: number;
}

/** Characters from public stories, newest first, with their story and its creator. */
export async function listPublicCharacters(
  supabase: SupabaseClient,
  { q, style, limit, offset }: GalleryOptions,
): Promise<{ data: GalleryCharacter[]; meta: ListMeta }> {
  let query = supabase
    .from("characters")
    .select(`${CHARACTER_SELECT}, stories!inner(id, name, is_public, profiles!stories_owner_fkey(username))`, {
      count: "exact",
    })
    .eq("stories.is_public", true)
    // The gallery is for looking: characters still waiting for a picture stay out of it.
    .not("cover", "is", null);
  if (style) query = query.eq("style", style);
  if (q) query = query.ilike("name", `%${q.replace(/[%_\\]/g, "\\$&")}%`);

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw fromSupabase(error, "Characters");

  const rows = (data ?? []) as unknown as GalleryRow[];
  const characters = await toCharacters(supabase, rows);
  const result = characters.map((c, i) => ({
    ...c,
    story: { id: rows[i].stories.id, name: rows[i].stories.name },
    owner: { username: rows[i].stories.profiles?.username ?? null },
  }));
  return { data: result, meta: { total: count ?? result.length, limit, offset } };
}
