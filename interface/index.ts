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
  cover_url: string | null;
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
};

export type ViewerState = {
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
};

export type GeneratedImage = {
  /** Pass this to POST /api/v1/stories/:id/characters as image_path. */
  image_path: string;
  image_url: string;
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
