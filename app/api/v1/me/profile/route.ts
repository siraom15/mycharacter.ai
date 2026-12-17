import { requireUser } from "@/lib/api/auth";
import { ok, readJson, route } from "@/lib/api/http";
import { getProfile, saveProfile } from "@/lib/api/profiles";
import { profileUpdate } from "@/lib/api/schemas";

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
  return ok(await getProfile(supabase, user));
});
