// Shapes returned by the /api/v1 endpoints. These are the public contract of the API:
// the web app and any other client (mobile, scripts) use only these.

export type ProfileSummary = {
  id: string;
  username: string | null;
};

export type Character = {
  id: string;
  story_id: string;
  name: string;
  prompt: string;
  /** Personality, backstory or anything else worth remembering; not used for drawing. */
  note: string;
  cover_url: string | null;
  /** How the image was made; null for characters created before Phase 2. */
  style: string | null;
  model: string | null;
  seed: number | null;
  created_at: string;
};

export type Story = {
  id: string;
  name: string;
  description: string;
  cover_url: string | null;
  is_public: boolean;
  likes: number;
  views: number;
  created_at: string;
  owner: ProfileSummary;
  /** The caller's relation to the story; present when the caller is signed in. */
  viewer?: ViewerState;
};

export type ViewerState = {
  /** False for a signed-out visitor to a public story. */
  signed_in?: boolean;
  is_owner: boolean;
  liked: boolean;
  saved: boolean;
};

export type StoryDetail = Story & {
  characters: Character[];
  viewer: ViewerState;
};

export type Profile = {
  id: string;
  email: string | null;
  username: string | null;
  full_name: string | null;
  website: string | null;
  avatar_url: string | null;
  /** False until the welcome flow is finished or skipped. */
  onboarded: boolean;
};

/** A character in the public gallery, with the story it belongs to. */
export type GalleryCharacter = Character & {
  story: { id: string; name: string };
  owner: { username: string | null };
};

export type GeneratedImage = {
  /** Pass this to POST /api/v1/stories/:id/characters to save the character. */
  generation_id: string;
  image_url: string;
  style: string;
  model: string;
  /** null when the model doesn't take a seed (Cloudflare). */
  seed: number | null;
  /** The English the picture was drawn from, when the description was in another language. */
  prompt_en: string | null;
  /** Generations left in the current 24-hour window. */
  remaining: number;
};

export type StyleOption = {
  id: string;
  label: string;
  description: string;
};

export type GenerationUsage = {
  used: number;
  limit: number;
  remaining: number;
  /** When the next slot frees up, if the limit is reached. */
  resets_at: string | null;
};

export type ListMeta = {
  total: number;
  limit: number;
  offset: number;
};

export type ApiSuccess<T> = { data: T; meta?: ListMeta };

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};
