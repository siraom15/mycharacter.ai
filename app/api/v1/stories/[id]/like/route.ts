import { route } from "@/lib/api/http";
import { setReaction } from "@/lib/api/reactions";

/** PUT /api/v1/stories/:id/like — like the story. Returns { liked, likes }. */
export const PUT = route<{ id: string }>((req, { params }) => setReaction(req, params.id, "story_likes", true));

/** DELETE /api/v1/stories/:id/like — remove your like. Returns { liked, likes }. */
export const DELETE = route<{ id: string }>((req, { params }) => setReaction(req, params.id, "story_likes", false));
