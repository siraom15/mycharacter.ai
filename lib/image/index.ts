import "server-only";
import { cloudflareProvider } from "./cloudflare";
import { replicateProvider } from "./replicate";
import type { ImageProvider } from "./types";

export { ProviderError } from "./types";
export type { GenerateResult, ImageProvider } from "./types";

const PROVIDERS: Record<string, () => ImageProvider> = {
  cloudflare: cloudflareProvider,
  replicate: replicateProvider,
};

/**
 * The provider chosen by IMAGE_PROVIDER: "cloudflare" (free, the default) or "replicate" (paid).
 * Provider tokens are read here, on the server, and never reach the browser.
 */
export function getImageProvider(): ImageProvider {
  const id = (process.env.IMAGE_PROVIDER || "cloudflare").toLowerCase();
  const make = PROVIDERS[id];
  if (!make) {
    throw new Error(`Unknown IMAGE_PROVIDER "${id}". Use one of: ${Object.keys(PROVIDERS).join(", ")}.`);
  }
  return make();
}

/** Generations each user may make per rolling 24 hours. */
export function dailyGenerationLimit(): number {
  const n = Number(process.env.GENERATION_DAILY_LIMIT);
  return Number.isInteger(n) && n > 0 ? n : 20;
}

/** A random seed in the 32-bit range every provider accepts. */
export const randomSeed = () => Math.floor(Math.random() * 2_147_483_647);
