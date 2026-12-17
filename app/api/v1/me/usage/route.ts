import { requireUser } from "@/lib/api/auth";
import { getUsage } from "@/lib/api/generations";
import { ok, route } from "@/lib/api/http";

/** GET /api/v1/me/usage — character generations used and left in the last 24 hours. */
export const GET = route(async (req) => {
  const { supabase } = await requireUser(req);
  return ok(await getUsage(supabase));
});
