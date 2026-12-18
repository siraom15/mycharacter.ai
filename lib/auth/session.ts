import type { SupabaseClient } from "@supabase/supabase-js";

export interface AuthUser {
  id: string;
  email: string | null;
}

/**
 * The signed-in user, verified from the session's JWT. The project signs with an
 * asymmetric key (ES256), so this checks the signature locally against the cached JWKS
 * instead of a round trip to Supabase Auth on every request. An expiring token is
 * refreshed first. Returns null when there is no valid session.
 */
export async function getAuthUser(supabase: SupabaseClient, jwt?: string): Promise<AuthUser | null> {
  const { data, error } = await supabase.auth.getClaims(jwt);
  if (error || !data?.claims?.sub) return null;
  const { sub, email } = data.claims as { sub: string; email?: string };
  return { id: sub, email: email ?? null };
}
