import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { safeNext } from "@/lib/auth/redirect";

/**
 * GET /auth/callback — where Google sign-in and email-confirmation links return.
 * Trades the one-time code for a session cookie, then sends the visitor on.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
    console.error("[auth] code exchange failed", error.message);
  }
  // Supabase passes ?error_description when the provider refuses (for example a cancelled consent).
  return NextResponse.redirect(`${origin}/auth/login?error=callback_failed`);
}
