import { sniffImageType } from "./bytes";
import { ProviderError, type ImageProvider } from "./types";

const DEFAULT_MODEL = "@cf/black-forest-labs/flux-1-schnell";
/** Cloudflare's error code when its safety filter blocks a generation. */
const FILTERED = 8007;
/** Total tries when the safety filter blocks a generation. */
const MAX_ATTEMPTS = 3;

/**
 * Free tier: FLUX.1 [schnell] on Cloudflare Workers AI.
 * Needs CLOUDFLARE_ACCOUNT_ID and an API token with Workers AI read + edit permission.
 */
export function cloudflareProvider(): ImageProvider {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const model = process.env.CLOUDFLARE_IMAGE_MODEL || DEFAULT_MODEL;
  const steps = Math.min(Math.max(Number(process.env.CLOUDFLARE_IMAGE_STEPS) || 6, 1), 8);

  return {
    id: "cloudflare",
    model,
    paid: false,
    // The model's input schema rejects `seed` ("Additional properties '/seed' not allowed").
    supportsSeed: false,
    async generate({ prompt, signal }) {
      if (!accountId || !token) {
        throw new ProviderError("Cloudflare Workers AI is not configured.", false);
      }
      const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;

      for (let attempt = 1; ; attempt++) {
        const res = await fetch(url, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          // Prompts are capped at 2048 characters by the model.
          body: JSON.stringify({ prompt: prompt.slice(0, 2048), steps }),
          cache: "no-store",
          signal,
        });
        const body = await res.json().catch(() => null);
        const base64: unknown = body?.result?.image;
        if (res.ok && typeof base64 === "string") {
          const bytes = Uint8Array.from(Buffer.from(base64, "base64"));
          return { bytes, contentType: sniffImageType(bytes) ?? "image/jpeg" };
        }

        const errorCode = body?.errors?.[0]?.code;
        // 8007: the safety filter flagged the result ("Input prompt contains NSFW content").
        // It is random and often wrong for harmless young-looking characters, so try again.
        if (errorCode === FILTERED) {
          console.warn(`[image:cloudflare] safety filter blocked attempt ${attempt}/${MAX_ATTEMPTS}`);
          if (attempt < MAX_ATTEMPTS && !signal?.aborted) continue;
          throw new ProviderError("Cloudflare's safety filter blocked the image.", true, res.status, "content_filtered");
        }

        console.error("[image:cloudflare] failed", res.status, body?.errors ?? body);
        // 429 = out of free allowance or rate limited; 4xx otherwise = config problem.
        const retryable = res.status === 429 || res.status >= 500;
        throw new ProviderError("Cloudflare image generation failed.", retryable, res.status);
      }
    },
  };
}
