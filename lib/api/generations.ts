import type { SupabaseClient } from "@supabase/supabase-js";
import type { GenerationUsage } from "@/interface";
import { dailyGenerationLimit } from "@/lib/image";
import { ApiError, fromSupabase } from "./http";

const DAY_MS = 24 * 60 * 60 * 1000;

/** How many generations the caller has used in the last 24 hours (failed ones don't count). */
export async function getUsage(supabase: SupabaseClient): Promise<GenerationUsage> {
  const limit = dailyGenerationLimit();
  const since = new Date(Date.now() - DAY_MS).toISOString();
  const { data, error } = await supabase
    .from("generations")
    .select("created_at")
    .neq("status", "failed")
    .gt("created_at", since)
    .order("created_at", { ascending: true });
  if (error) throw fromSupabase(error, "Usage");

  const used = data?.length ?? 0;
  const remaining = Math.max(limit - used, 0);
  // At the limit, the next slot opens when the oldest counted generation turns 24 hours old.
  const oldest = data?.[used - limit]?.created_at;
  const resets_at = remaining === 0 && oldest ? new Date(new Date(oldest).getTime() + DAY_MS).toISOString() : null;
  return { used, limit, remaining, resets_at };
}

/** What a character keeps from the generation its picture comes from, and the description drawn. */
export async function pictureFields(supabase: SupabaseClient, generationId: string) {
  // Row-level security only returns the caller's own generations.
  const { data, error } = await supabase
    .from("generations")
    .select("id, prompt, style, model, seed, image_path, status")
    .eq("id", generationId)
    .maybeSingle();
  if (error) throw fromSupabase(error, "Generation");
  if (!data || data.status !== "succeeded" || !data.image_path) {
    throw new ApiError(400, "invalid_generation", "Generate the character image first, then save it.");
  }
  return {
    prompt: data.prompt as string,
    fields: {
      cover: data.image_path as string,
      generation_id: data.id as string,
      style: data.style as string | null,
      model: data.model as string | null,
      seed: data.seed as number | null,
    },
  };
}
