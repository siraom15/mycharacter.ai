import { z } from "zod";
import { STYLE_IDS } from "@/lib/image/styles";

const trimmed = (max: number) => z.string().trim().max(max);

export const idParam = z.string().uuid({ message: "The id is not valid." });

export const listQuery = z.object({
  q: trimmed(100).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(24),
  offset: z.coerce.number().int().min(0).default(0),
});

export const storyCreate = z.object({
  name: trimmed(120).min(1, "Give the story a name."),
  description: trimmed(2000).default(""),
  is_public: z.boolean().default(false),
});

export const storyUpdate = storyCreate
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to change." });

export const characterCreate = z.object({
  name: trimmed(120).min(1, "Give the character a name."),
  /** Defaults to the description used for the generation, or empty without one. */
  prompt: trimmed(2000).min(1).optional(),
  note: trimmed(2000).optional(),
  /** generation_id returned by POST /api/v1/characters/generate. Leave it out to add the picture later. */
  generation_id: z.string().uuid("Generate the character image first, then save it.").optional(),
});

/** Change a character's name, description, note or picture. */
export const characterUpdate = z
  .object({
    name: trimmed(120).min(1, "Give the character a name."),
    prompt: trimmed(2000),
    note: trimmed(2000),
    generation_id: z.string().uuid("Generate the character image first, then save it."),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to change." });

export const characterGenerate = z.object({
  /** The user's description of the character; the style template is added on the server. */
  prompt: trimmed(1000).min(1, "Describe the character."),
  style: z.enum(STYLE_IDS, { message: "Pick one of the listed styles." }).optional(),
  /** Reuse a seed to get a similar image again (ignored by models without seeds). */
  seed: z.number().int().min(0).max(2_147_483_647).optional(),
});

export const profileUpdate = z
  .object({
    username: trimmed(40)
      .min(3, "Usernames need at least 3 characters.")
      .regex(/^[a-zA-Z0-9_.-]+$/, "Use letters, numbers, dots, dashes or underscores."),
    full_name: trimmed(120).nullable(),
    website: z.union([z.literal(""), z.string().trim().url("Enter a full URL, like https://example.com")]).nullable(),
    /** Mark the welcome flow as finished. */
    onboarded: z.literal(true),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to change." });

export const galleryQuery = z.object({
  q: trimmed(100).optional(),
  style: z.enum(STYLE_IDS).optional(),
  limit: z.coerce.number().int().min(1).max(48).default(24),
  offset: z.coerce.number().int().min(0).default(0),
});

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"] as const;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
