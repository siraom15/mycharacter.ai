import { getContext, requireUser } from "@/lib/api/auth";
import { ApiError, fromSupabase, ok, readJson, route } from "@/lib/api/http";
import { characterCreate, idParam } from "@/lib/api/schemas";
import { isOwnPath } from "@/lib/api/storage";
import {
  assertStoryOwner,
  assertStoryVisible,
  CHARACTER_SELECT,
  toCharacters,
  type CharacterRow,
} from "@/lib/api/stories";

type Params = { id: string };

/** GET /api/v1/stories/:id/characters — the story's characters, oldest first. */
export const GET = route<Params>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase } = await getContext(req);
  await assertStoryVisible(supabase, id);
  const { data, error } = await supabase
    .from("characters")
    .select(CHARACTER_SELECT)
    .eq("story_id", id)
    .order("created_at", { ascending: true });
  if (error) throw fromSupabase(error, "Characters");
  return ok(await toCharacters(supabase, (data ?? []) as CharacterRow[]));
});

/**
 * POST /api/v1/stories/:id/characters — add a character (owner only).
 * `image_path` must come from POST /api/v1/characters/generate.
 */
export const POST = route<Params>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase, user } = await requireUser(req);
  const input = await readJson(req, characterCreate);
  if (!isOwnPath(user.id, input.image_path)) {
    throw new ApiError(400, "invalid_image", "Generate the character image first, then save it.");
  }
  await assertStoryOwner(supabase, id, user.id);

  const { data, error } = await supabase
    .from("characters")
    .insert({ story_id: id, name: input.name, prompt: input.prompt, cover: input.image_path })
    .select(CHARACTER_SELECT)
    .single();
  if (error) throw fromSupabase(error, "Character");
  const [character] = await toCharacters(supabase, [data as CharacterRow]);
  return ok(character, { status: 201 });
});
