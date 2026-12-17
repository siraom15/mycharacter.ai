import { sniffImageType } from "./bytes";
import { ProviderError, type ImageProvider } from "./types";

const DEFAULT_MODEL = "@cf/black-forest-labs/flux-1-schnell";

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
    async generate({ prompt, seed, signal }) {
      if (!accountId || !token) {
        throw new ProviderError("Cloudflare Workers AI is not configured.", false);
      }
      const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        // Prompts are capped at 2048 characters by the model.
        body: JSON.stringify({ prompt: prompt.slice(0, 2048), steps, seed }),
        cache: "no-store",
        signal,
      });
      const body = await res.json().catch(() => null);
      const base64: unknown = body?.result?.image;
      if (!res.ok || typeof base64 !== "string") {
        console.error("[image:cloudflare] failed", res.status, body?.errors ?? body);
        // 429 = out of free allowance or rate limited; 4xx otherwise = config problem.
        const retryable = res.status === 429 || res.status >= 500;
        throw new ProviderError("Cloudflare image generation failed.", retryable, res.status);
      }
      const bytes = Uint8Array.from(Buffer.from(base64, "base64"));
      return { bytes, contentType: sniffImageType(bytes) ?? "image/jpeg" };
    },
  };
}
