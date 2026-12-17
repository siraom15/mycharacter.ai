import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { safeNext } from "@/lib/auth/redirect";

/** Is the Google provider switched on in this Supabase project? */
async function googleEnabled(): Promise<boolean> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
      cache: "no-store",
    });
    const settings = await res.json();
    return settings?.external?.google === true;
  } catch {
    return false;
  }
}

/**
 * POST /auth/google — start "Continue with Google". Supabase stores the PKCE verifier in a
 * cookie through the server client, then Google sends the visitor back to /auth/callback.
 */
export async function POST(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const form = await request.formData().catch(() => null);
  const next = safeNext(form?.get("next")?.toString());
  const back = (error: string) => NextResponse.redirect(`${origin}/auth/login?error=${error}`, { status: 303 });

  if (!(await googleEnabled())) return back("google_disabled");

  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) {
    console.error("[auth] google sign-in could not start", error?.message);
    return back("google_failed");
  }
  return NextResponse.redirect(data.url, { status: 303 });
}
