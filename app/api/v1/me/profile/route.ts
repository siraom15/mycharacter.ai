import { requireUser } from "@/lib/api/auth";
import { ok, readJson, route } from "@/lib/api/http";
import { getProfile, saveProfile } from "@/lib/api/profiles";
import { profileUpdate } from "@/lib/api/schemas";
import { cookies } from "next/headers";
import { ONBOARDED_COOKIE } from "@/utils/supabase/middleware";

/** GET /api/v1/me/profile — the caller's profile. */
export const GET = route(async (req) => {
  const { supabase, user } = await requireUser(req);
  return ok(await getProfile(supabase, user));
});

/** PATCH /api/v1/me/profile — change username, full_name or website; onboarded: true ends the welcome flow. */
export const PATCH = route(async (req) => {
  const { supabase, user } = await requireUser(req);
  const input = await readJson(req, profileUpdate);
  if (input.website === "") input.website = null;
  const { onboarded, ...fields } = input;
  await saveProfile(supabase, user, { ...fields, ...(onboarded ? { onboarded_at: new Date().toISOString() } : {}) });
  if (onboarded) {
    // Let the middleware skip its onboarding lookup from the next page on.
    cookies().set(ONBOARDED_COOKIE, user.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  }
  return ok(await getProfile(supabase, user));
});
