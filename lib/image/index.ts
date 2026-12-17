import "server-only";
import { ApiError } from "@/lib/api/http";

export interface GeneratedImageBytes {
  bytes: Uint8Array;
  contentType: string;
}

/**
 * Generate a character image from a prompt. Runs on the server only, so provider
 * tokens never reach the browser. Phase 2 adds a free/paid provider switch here.
 */
export async function generateCharacterImage(prompt: string): Promise<GeneratedImageBytes> {
  const endpoint = process.env.WIZMODEL_API_ENDPOINT;
  const token = process.env.WIZMODEL_TOKEN;
  if (!endpoint || !token) {
    throw new ApiError(503, "generator_unavailable", "Character generation isn't set up yet. Please try again later.");
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ prompt, steps: 100 }),
    cache: "no-store",
  });
  const result = await res.json().catch(() => null);
  const base64: unknown = result?.images?.[0];
  if (!res.ok || typeof base64 !== "string") {
    console.error("[image] generation failed", res.status, result);
    throw new ApiError(502, "generation_failed", "We couldn't generate that character. Please try again.");
  }

  return { bytes: Uint8Array.from(Buffer.from(base64, "base64")), contentType: "image/png" };
}
