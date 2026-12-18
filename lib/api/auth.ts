import { createClient as createTokenClient, type SupabaseClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { createClient as createCookieClient } from "@/utils/supabase/server";
import { getAuthUser, type AuthUser } from "@/lib/auth/session";
import { ApiError } from "./http";

export interface RequestContext {
  supabase: SupabaseClient;
  user: AuthUser | null;
}

/**
 * Build a Supabase client that acts as the caller, so row-level security applies.
 * Accepts either the browser's session cookie or an `Authorization: Bearer <access token>`
 * header (for mobile apps and other API clients). The JWT is verified locally (getClaims),
 * not with a round trip to Supabase Auth.
 */
export async function getContext(req: NextRequest): Promise<RequestContext> {
  const header = req.headers.get("authorization");
  const token = header?.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : null;

  if (token) {
    const supabase = createTokenClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      },
    );
    const user = await getAuthUser(supabase, token);
    if (!user) {
      throw new ApiError(401, "invalid_token", "Your session has expired. Please sign in again.");
    }
    return { supabase, user };
  }

  const supabase = createCookieClient();
  return { supabase, user: await getAuthUser(supabase) };
}

/** Like getContext, but rejects callers who are not signed in. */
export async function requireUser(req: NextRequest): Promise<RequestContext & { user: AuthUser }> {
  const ctx = await getContext(req);
  if (!ctx.user) {
    throw new ApiError(401, "unauthenticated", "Please sign in to continue.");
  }
  return ctx as RequestContext & { user: AuthUser };
}
