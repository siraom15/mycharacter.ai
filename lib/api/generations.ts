import type { SupabaseClient } from "@supabase/supabase-js";
import type { GenerationUsage } from "@/interface";
import { dailyGenerationLimit } from "@/lib/image";
import { fromSupabase } from "./http";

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
