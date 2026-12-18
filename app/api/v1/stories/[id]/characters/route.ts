import { getContext, requireUser } from "@/lib/api/auth";
import { pictureFields } from "@/lib/api/generations";
import { fromSupabase, ok, readJson, route } from "@/lib/api/http";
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
 * POST /api/v1/stories/:id/characters — add a character (owner only). Send the generation_id
 * returned by POST /api/v1/characters/generate to give it that picture, or add one later
 * with PATCH /api/v1/characters/:id.
 */
export const POST = route<Params>(async (req, { params }) => {
  const id = idParam.parse(params.id);
  const { supabase, user } = await requireUser(req);
  const input = await readJson(req, characterCreate);

  const picture = input.generation_id ? await pictureFields(supabase, input.generation_id) : null;

  const { data, error } = await supabase
    .from("characters")
    .insert({
      story_id: id,
      name: input.name,
      prompt: input.prompt ?? picture?.prompt ?? "",
      ...(input.note ? { note: input.note } : {}),
      ...picture?.fields,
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
