// Style presets and the prompt template. Every character is drawn as the same kind of
// shot (one character, centered, upper body, plain background) so a story's cast looks
// consistent; the style only changes the medium.

export interface CharacterStyle {
  id: string;
  label: string;
  description: string;
  /** Describes the medium; goes before the user's description. */
  medium: string;
  /** Extra look-and-feel words; go after the user's description. */
  finish: string;
}

export const STYLES: CharacterStyle[] = [
  {
    id: "storybook",
    label: "Storybook",
    description: "Soft watercolor, like a children's book",
    medium: "Storybook watercolor illustration",
    finish: "soft edges, warm gentle colors, hand-painted paper texture",
  },
  {
    id: "anime",
    label: "Anime",
    description: "Clean lines and bright cel shading",
    medium: "Anime character art",
    finish: "clean line art, cel shading, vibrant colors, expressive eyes",
  },
  {
    id: "realistic",
    label: "Realistic",
    description: "Cinematic, photo-like portrait",
    medium: "Cinematic realistic portrait photograph",
    finish: "natural lighting, shallow depth of field, detailed skin and fabric",
  },
  {
    id: "fantasy",
    label: "Fantasy art",
    description: "Painterly fantasy concept art",
    medium: "Painterly fantasy concept art",
    finish: "dramatic lighting, rich detail, oil painting brushwork",
  },
  {
    id: "comic",
    label: "Comic",
    description: "Bold ink and flat colors",
    medium: "Comic book illustration",
    finish: "bold ink outlines, flat colors, halftone shading",
  },
  {
    id: "pixel",
    label: "Pixel art",
    description: "Retro 16-bit game sprite",
    medium: "16-bit pixel art character portrait",
    finish: "limited palette, crisp pixels, retro video game style",
  },
];

export const DEFAULT_STYLE = "storybook";

export const STYLE_IDS = STYLES.map((s) => s.id) as [string, ...string[]];

export function getStyle(id: string | null | undefined): CharacterStyle {
  return STYLES.find((s) => s.id === id) ?? STYLES.find((s) => s.id === DEFAULT_STYLE)!;
}

/** Turn the user's description into the full prompt sent to the model. */
export function buildPrompt(description: string, styleId: string | null | undefined): string {
  const style = getStyle(styleId);
  const subject = description.trim().replace(/[.\s]+$/, "");
  return [
    `${style.medium} of a single character: ${subject}.`,
    `${style.finish}.`,
    "Upper body, centered, facing the viewer, simple plain background.",
    "No text, no watermark, no border.",
  ].join(" ");
}
