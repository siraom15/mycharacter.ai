import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { GalleryCharacter } from "@/interface";
import { listPublicCharacters } from "@/lib/api/gallery";

/**
 * Data the public landing page shows, read without a session (only what anyone may see,
 * under the same row-level security). No cookies means the page can be cached and
 * re-rendered in the background (see `revalidate` on the page).
 */
function anonClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** The newest characters from public stories; an empty list if anything goes wrong. */
export async function getFreshCharacters(limit = 8): Promise<GalleryCharacter[]> {
  try {
    const { data } = await listPublicCharacters(anonClient(), { limit, offset: 0 });
    return data;
  } catch (error) {
    console.error("[landing] could not load public characters", error);
    return [];
  }
}
