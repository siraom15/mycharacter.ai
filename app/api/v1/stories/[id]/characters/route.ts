import { getContext, requireUser } from "@/lib/api/auth";
import { ApiError, fromSupabase, ok, readJson, route } from "@/lib/api/http";
import { characterCreate, idParam } from "@/lib/api/schemas";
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
 * POST /api/v1/stories/:id/characters — add a character (owner only) from a
 * generation_id returned by POST /api/v1/characters/generate.
 */
export const POST = route<Params>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase, user } = await requireUser(req);
  const input = await readJson(req, characterCreate);

  // Row-level security only returns the caller's own generations.
  const { data: generation, error: genError } = await supabase
    .from("generations")
    .select("id, prompt, style, model, seed, image_path, status")
    .eq("id", input.generation_id)
    .maybeSingle();
  if (genError) throw fromSupabase(genError, "Generation");
  if (!generation || generation.status !== "succeeded" || !generation.image_path) {
    throw new ApiError(400, "invalid_generation", "Generate the character image first, then save it.");
  }

  const { data, error } = await supabase
    .from("characters")
    .insert({
      story_id: id,
      name: input.name,
      prompt: input.prompt ?? generation.prompt,
      cover: generation.image_path,
      generation_id: generation.id,
      style: generation.style,
      model: generation.model,
      seed: generation.seed,
    })
    .select(CHARACTER_SELECT)
    .single();
  if (error) {
    // Row-level security refuses the insert for someone else's story; say which case it is.
    if (error.code === "42501" || error.code === "23503") await assertStoryOwner(supabase, id, user.id);
    throw fromSupabase(error, "Character");
  }
  const [character] = await toCharacters(supabase, [data as CharacterRow]);
  return ok(character, { status: 201 });
});
