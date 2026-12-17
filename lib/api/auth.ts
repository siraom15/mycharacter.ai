import { createClient as createTokenClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { createClient as createCookieClient } from "@/utils/supabase/server";
import { ApiError } from "./http";

export interface RequestContext {
  supabase: SupabaseClient;
  user: User | null;
}

/**
 * Build a Supabase client that acts as the caller, so row-level security applies.
 * Accepts either the browser's session cookie or an `Authorization: Bearer <access token>`
 * header (for mobile apps and other API clients).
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
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      throw new ApiError(401, "invalid_token", "Your session has expired. Please sign in again.");
    }
    return { supabase, user: data.user };
  }

  const supabase = createCookieClient();
  const { data } = await supabase.auth.getUser();
  return { supabase, user: data.user ?? null };
}

/** Like getContext, but rejects callers who are not signed in. */
export async function requireUser(req: NextRequest): Promise<RequestContext & { user: User }> {
  const ctx = await getContext(req);
  if (!ctx.user) {
    throw new ApiError(401, "unauthenticated", "Please sign in to continue.");
  }
  return ctx as RequestContext & { user: User };
}
