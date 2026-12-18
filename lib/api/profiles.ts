import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthUser as User } from "@/lib/auth/session";
import type { Profile } from "@/interface";
import { ApiError, fromSupabase } from "./http";
import { resolveUrl } from "./storage";

export async function getProfile(supabase: SupabaseClient, user: User): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, full_name, website, avatar_url, onboarded_at")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw fromSupabase(error, "Profile");

  return {
    id: user.id,
    email: user.email ?? null,
    username: data?.username ?? null,
    full_name: data?.full_name ?? null,
    website: data?.website ?? null,
    avatar_url: await resolveUrl(supabase, "avatars", data?.avatar_url ?? null),
    onboarded: !!data?.onboarded_at,
  };
}

/** Create or update the caller's profile row with the given fields. */
export async function saveProfile(supabase: SupabaseClient, user: User, fields: Record<string, unknown>) {
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, ...fields, updated_at: new Date().toISOString() });
  if (error) {
    if (error.code === "23505") {
      throw new ApiError(409, "username_taken", "That username is taken. Try another.");
    }
    throw fromSupabase(error, "Profile");
  }
}
