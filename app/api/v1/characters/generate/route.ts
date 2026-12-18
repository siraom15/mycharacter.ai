import { requireUser } from "@/lib/api/auth";
import { getUsage } from "@/lib/api/generations";
import { ApiError, fromSupabase, ok, readJson, route } from "@/lib/api/http";
import { characterGenerate } from "@/lib/api/schemas";
import { resolveUrl, uploadToUserFolder } from "@/lib/api/storage";
import { dailyGenerationLimit, getImageProvider, ProviderError, randomSeed } from "@/lib/image";
import { needsEnglish, toEnglishPrompt, TranslationError } from "@/lib/image/prompt";
import { buildPrompt, getStyle } from "@/lib/image/styles";
import type { GeneratedImage } from "@/interface";

export const maxDuration = 60;

/** Leave a few seconds of the 60s budget for saving the image. */
const GENERATE_TIMEOUT_MS = 52_000;

/**
 * POST /api/v1/characters/generate — draw a character from a description and a style.
 * Descriptions in Thai (or another script) are put into English for the image model first.
 * Counts toward the caller's daily limit unless it fails. Pass the returned
 * generation_id to POST /api/v1/stories/:id/characters to save the character.
 */
export const POST = route(async (req) => {
  const { supabase, user } = await requireUser(req);
  const input = await readJson(req, characterGenerate);
  const style = getStyle(input.style);

  let provider;
  try {
    provider = getImageProvider();
  } catch (error) {
    console.error("[generate] provider misconfigured", error);
    throw new ApiError(503, "generator_unavailable", "Character generation isn't available right now. Please try again later.");
  }
  // Only record a seed when the model uses it; otherwise it wouldn't reproduce the image.
  const seed = provider.supportsSeed ? input.seed ?? randomSeed() : null;

  // Reserve a slot first so parallel requests can't go over the limit.
  const { data: slot, error: reserveError } = await supabase
    .rpc("reserve_generation", {
      p_prompt: input.prompt,
      p_style: style.id,
      p_provider: provider.id,
      p_model: provider.model,
      p_seed: seed,
      p_limit: dailyGenerationLimit(),
    })
    .single<{ generation_id: string | null; remaining: number }>();
  if (reserveError) throw fromSupabase(reserveError, "Generation");
  if (!slot.generation_id) {
    const usage = await getUsage(supabase);
    throw new ApiError(
      429,
      "generation_limit",
      `You've used all ${usage.limit} character generations for today. You can generate again later.`,
      { resets_at: usage.resets_at },
    );
  }
  const generationId = slot.generation_id;

  try {
    // One deadline for translating and drawing together.
    const signal = AbortSignal.timeout(GENERATE_TIMEOUT_MS);
    const english = await toEnglishPrompt(input.prompt);
    const image = await provider.generate({ prompt: buildPrompt(english, style.id), seed: seed ?? undefined, signal });
    const path = await uploadToUserFolder(
      supabase,
      "images",
      user.id,
      "generated",
      new Blob([image.bytes], { type: image.contentType }),
      image.contentType,
    );
    const { error } = await supabase.rpc("complete_generation", { p_id: generationId, p_image_path: path });
    if (error) throw fromSupabase(error, "Generation");

    const result: GeneratedImage = {
      generation_id: generationId,
      image_url: (await resolveUrl(supabase, "images", path)) ?? "",
      style: style.id,
      model: provider.model,
      seed,
      prompt_en: needsEnglish(input.prompt) ? english : null,
      remaining: slot.remaining,
    };
    return ok(result, { status: 201 });
  } catch (error) {
    // Give the slot back: failed generations don't count toward the limit.
    await supabase.rpc("fail_generation", { p_id: generationId });

    if (error instanceof ApiError) throw error;
    if (error instanceof TranslationError) {
      throw new ApiError(
        502,
        "translation_failed",
        "We couldn't translate that description. Try again, or write it in English. This didn't use up a generation.",
      );
    }
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    if (timedOut) {
      throw new ApiError(504, "generation_timeout", "Generating took too long. Please try again.");
    }
    if (error instanceof ProviderError && error.kind === "content_filtered") {
      throw new ApiError(
        422,
        "content_filtered",
        "The image service's safety filter blocked this picture. It sometimes flags harmless characters, especially young-looking ones. Try again, pick another style, or add details like age or clothing. This didn't use up a generation.",
      );
    }
    if (error instanceof ProviderError && !error.retryable) {
      throw new ApiError(503, "generator_unavailable", "Character generation isn't available right now. Please try again later.");
    }
    console.error("[generate] failed", error);
    throw new ApiError(502, "generation_failed", "We couldn't generate that character. Try again, or change the description a little.");
  }
});
