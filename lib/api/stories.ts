import type { SupabaseClient } from "@supabase/supabase-js";
import type { Character, ListMeta, Story, StoryDetail } from "@/interface";
import { ApiError, fromSupabase, notFound } from "./http";
import { resolveUrls } from "./storage";

// Row shapes as PostgREST returns them for the selects below.
type ProfileRow = { id: string; username: string | null } | null;
type CharacterRow = {
  id: string;
  story_id: string;
  name: string;
  prompt: string | null;
  note?: string | null;
  cover: string | null;
  style: string | null;
  model: string | null;
  seed: number | null;
  created_at: string;
};
type StoryRow = {
  id: string;
  owner: string;
  name: string;
  description: string | null;
  cover: string | null;
  is_public: boolean;
  likes: number;
  views: number;
  created_at: string;
  profiles: ProfileRow;
};

// Name the owner foreign key: story_likes and saved_stories also link stories to
// profiles, so a bare `profiles(...)` embed is ambiguous (PostgREST error PGRST201).
export const STORY_SELECT =
  "id, owner, name, description, cover, is_public, likes, views, created_at, profiles!stories_owner_fkey(id, username)";
// Every column, so a database still waiting for the newest migration (note) keeps answering.
const CHARACTER_SELECT = "*";

function toStory(row: StoryRow, urls: Map<string, string>): Story {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    cover_url: row.cover ? urls.get(row.cover) ?? null : null,
    is_public: row.is_public,
    likes: row.likes,
    views: row.views,
    created_at: row.created_at,
    owner: { id: row.owner, username: row.profiles?.username ?? null },
  };
}

function toCharacter(row: CharacterRow, urls: Map<string, string>): Character {
  return {
    id: row.id,
    story_id: row.story_id,
    name: row.name,
    prompt: row.prompt ?? "",
    note: row.note ?? "",
    cover_url: row.cover ? urls.get(row.cover) ?? null : null,
    style: row.style,
    model: row.model,
    seed: row.seed === null ? null : Number(row.seed),
    created_at: row.created_at,
  };
}

export async function toStories(supabase: SupabaseClient, rows: StoryRow[]): Promise<Story[]> {
  const urls = await resolveUrls(supabase, "images", rows.map((r) => r.cover));
  return rows.map((r) => toStory(r, urls));
}

export async function toCharacters(supabase: SupabaseClient, rows: CharacterRow[]): Promise<Character[]> {
  const urls = await resolveUrls(supabase, "images", rows.map((r) => r.cover));
  return rows.map((r) => toCharacter(r, urls));
}

export interface ListOptions {
  q?: string;
  limit: number;
  offset: number;
}

/**
 * List stories with a filter applied by the caller (public, mine, saved).
 * `extraSelect` adds embedded resources the filter needs, e.g. an inner join.
 */
export async function listStories(
  supabase: SupabaseClient,
  { q, limit, offset }: ListOptions,
  filter: (query: any) => any,
  extraSelect = "",
  userId: string | null = null,
): Promise<{ data: Story[]; meta: ListMeta }> {
  let query = supabase
    .from("stories")
    .select(extraSelect ? `${STORY_SELECT}, ${extraSelect}` : STORY_SELECT, { count: "exact" });
  query = filter(query);
  if (q) query = query.ilike("name", `%${q.replace(/[%_\\]/g, "\\$&")}%`);
  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw fromSupabase(error, "Stories");
  const rows = (data ?? []) as unknown as StoryRow[];
  // Image signing and the caller's like/save state are independent: fetch both at once.
  const [stories, viewer] = await Promise.all([
    toStories(supabase, rows),
    userId && rows.length ? viewerState(supabase, rows.map((r) => r.id), userId) : null,
  ]);
  if (viewer && userId) {
    for (const s of stories) {
      s.viewer = { is_owner: s.owner.id === userId, liked: viewer.liked.has(s.id), saved: viewer.saved.has(s.id) };
    }
  }
  return { data: stories, meta: { total: count ?? stories.length, limit, offset } };
}

/** The caller's likes and saves among these stories: two queries for the whole page. */
async function viewerState(supabase: SupabaseClient, ids: string[], userId: string) {
  const [likes, saves] = await Promise.all([
    supabase.from("story_likes").select("story_id").eq("user_id", userId).in("story_id", ids),
    supabase.from("saved_stories").select("story_id").eq("user_id", userId).in("story_id", ids),
  ]);
  if (likes.error) throw fromSupabase(likes.error, "Stories");
  if (saves.error) throw fromSupabase(saves.error, "Stories");
  return {
    liked: new Set((likes.data ?? []).map((r) => r.story_id as string)),
    saved: new Set((saves.data ?? []).map((r) => r.story_id as string)),
  };
}

/** Fetch one visible story with its characters and the caller's like/save state. */
export async function getStoryDetail(
  supabase: SupabaseClient,
  id: string,
  userId: string | null,
): Promise<StoryDetail> {
  // The like and save lookups don't depend on the story row, so all three run at once.
  const [storyRes, likeRes, saveRes] = await Promise.all([
    supabase
      .from("stories")
      .select(`${STORY_SELECT}, characters(${CHARACTER_SELECT})`)
      .eq("id", id)
      .order("created_at", { referencedTable: "characters", ascending: true })
      .single(),
    userId
      ? supabase.from("story_likes").select("story_id").eq("story_id", id).eq("user_id", userId).maybeSingle()
      : null,
    userId
      ? supabase.from("saved_stories").select("story_id").eq("story_id", id).eq("user_id", userId).maybeSingle()
      : null,
  ]);
  if (storyRes.error) throw fromSupabase(storyRes.error, "Story");

  const row = storyRes.data as unknown as StoryRow & { characters: CharacterRow[] };
  const urls = await resolveUrls(supabase, "images", [row.cover, ...row.characters.map((c) => c.cover)]);
  const liked = !!likeRes?.data;
  const saved = !!saveRes?.data;

  return {
    ...toStory(row, urls),
    characters: row.characters.map((c) => toCharacter(c, urls)),
    viewer: { signed_in: !!userId, is_owner: userId === row.owner, liked, saved },
  };
}

/** Make sure the caller can see the story; returns its owner id, throws 404 otherwise. */
export async function assertStoryVisible(supabase: SupabaseClient, id: string): Promise<string> {
  const { data, error } = await supabase.from("stories").select("owner").eq("id", id).maybeSingle();
  if (error) throw fromSupabase(error, "Story");
  if (!data) throw notFound("Story");
  return data.owner as string;
}

/** Make sure the story exists and the caller owns it; throws 404 or 403 otherwise. */
export async function assertStoryOwner(supabase: SupabaseClient, id: string, userId: string) {
  const owner = await assertStoryVisible(supabase, id);
  if (owner !== userId) {
    throw new ApiError(403, "forbidden", "Only the story's creator can change it.");
  }
}

export { CHARACTER_SELECT };
export type { CharacterRow, StoryRow };
