import { route } from "@/lib/api/http";
import { setReaction } from "@/lib/api/reactions";

/** PUT /api/v1/stories/:id/save — add the story to your saved list. Returns { saved }. */
export const PUT = route<{ id: string }>((req, { params }) => setReaction(req, params.id, "saved_stories", true));

/** DELETE /api/v1/stories/:id/save — remove it from your saved list. Returns { saved }. */
export const DELETE = route<{ id: string }>((req, { params }) => setReaction(req, params.id, "saved_stories", false));
