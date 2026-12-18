import { ok, route } from "@/lib/api/http";

/** GET /api/v1 — health check and a list of endpoints. */
export const GET = route(async () =>
  ok({
    name: "MyCharacter.AI API",
    version: "v1",
    auth: "Supabase session cookie, or Authorization: Bearer <Supabase access token>",
    endpoints: [
      "GET    /api/v1/stories?q=&limit=&offset=",
      "POST   /api/v1/stories",
      "GET    /api/v1/stories/:id",
      "PATCH  /api/v1/stories/:id",
      "DELETE /api/v1/stories/:id",
      "POST   /api/v1/stories/:id/cover",
      "GET    /api/v1/stories/:id/characters",
      "POST   /api/v1/stories/:id/characters",
      "PUT    /api/v1/stories/:id/like",
      "DELETE /api/v1/stories/:id/like",
      "PUT    /api/v1/stories/:id/save",
      "DELETE /api/v1/stories/:id/save",
      "POST   /api/v1/stories/:id/view",
      "GET    /api/v1/me/stories",
      "GET    /api/v1/me/saved",
      "GET    /api/v1/me/usage",
      "GET    /api/v1/me/profile",
      "PATCH  /api/v1/me/profile",
      "POST   /api/v1/me/avatar",
      "GET    /api/v1/characters?q=&style=&limit=&offset=",
      "GET    /api/v1/characters/styles",
      "POST   /api/v1/characters/generate",
      "PATCH  /api/v1/characters/:id",
      "DELETE /api/v1/characters/:id",
    ],
  }),
);
