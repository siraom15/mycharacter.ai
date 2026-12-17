import type { NextRequest } from "next/server";
import { requireUser } from "./auth";
import { fromSupabase, ok } from "./http";
import { idParam } from "./schemas";
import { assertStoryVisible } from "./stories";

type Table = "story_likes" | "saved_stories";

/**
 * Shared PUT/DELETE handling for likes and saves: PUT adds the caller's row,
 * DELETE removes it. Both are idempotent and return the new state.
 */
export async function setReaction(req: NextRequest, rawId: string, table: Table, on: boolean) {
  const id = idParam.parse(rawId);
  const { supabase, user } = await requireUser(req);
  await assertStoryVisible(supabase, id);

  if (on) {
    const { error } = await supabase.from(table).insert({ story_id: id, user_id: user.id });
    if (error && error.code !== "23505") throw fromSupabase(error, "Story");
  } else {
    const { error } = await supabase.from(table).delete().eq("story_id", id).eq("user_id", user.id);
    if (error) throw fromSupabase(error, "Story");
  }

  if (table === "saved_stories") return ok({ saved: on });

  const { data, error } = await supabase.from("stories").select("likes").eq("id", id).single();
  if (error) throw fromSupabase(error, "Story");
  return ok({ liked: on, likes: data.likes as number });
}
