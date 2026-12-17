import { sniffImageType } from "./bytes";
import { ProviderError, type ImageProvider } from "./types";

const DEFAULT_MODEL = "black-forest-labs/flux-dev";
const API = "https://api.replicate.com/v1";

type Prediction = {
  id: string;
  status: "starting" | "processing" | "succeeded" | "failed" | "canceled";
  output: string | string[] | null;
  error: unknown;
  urls?: { get?: string };
};

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(signal.reason);
    });
  });

/**
 * Paid tier: FLUX on Replicate (flux-dev by default; set REPLICATE_MODEL to change).
 * Replicate deletes outputs after an hour, so the image is downloaded right away.
 */
export function replicateProvider(): ImageProvider {
  const token = process.env.REPLICATE_API_TOKEN;
  const model = process.env.REPLICATE_MODEL || DEFAULT_MODEL;
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  return {
    id: "replicate",
    model,
    paid: true,
    supportsSeed: true,
    async generate({ prompt, seed, signal }) {
      if (!token) throw new ProviderError("Replicate is not configured.", false);

      const res = await fetch(`${API}/models/${model}/predictions`, {
        method: "POST",
        // Wait up to 50s for the result in this request, leaving time to download it.
        headers: { ...headers, Prefer: "wait=50" },
        body: JSON.stringify({
          input: { prompt, seed, aspect_ratio: "1:1", output_format: "png", num_outputs: 1 },
        }),
        cache: "no-store",
        signal,
      });
      let prediction = (await res.json().catch(() => null)) as Prediction | null;
      if (!res.ok || !prediction?.id) {
        console.error("[image:replicate] create failed", res.status, prediction);
        throw new ProviderError("Replicate image generation failed.", res.status === 429 || res.status >= 500, res.status);
      }

      // If the wait ran out, poll until done or the route's deadline aborts us.
      while (prediction.status === "starting" || prediction.status === "processing") {
        await sleep(1500, signal);
        const poll = await fetch(prediction.urls?.get ?? `${API}/predictions/${prediction.id}`, {
          headers,
          cache: "no-store",
          signal,
        });
        prediction = (await poll.json()) as Prediction;
      }

      const output = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
      if (prediction.status !== "succeeded" || typeof output !== "string") {
        console.error("[image:replicate] prediction failed", prediction.status, prediction.error);
        if (/nsfw/i.test(String(prediction.error ?? ""))) {
          throw new ProviderError("Replicate's safety filter blocked the image.", true, undefined, "content_filtered");
        }
        throw new ProviderError("Replicate image generation failed.");
      }

      const file = await fetch(output, { cache: "no-store", signal });
      if (!file.ok) throw new ProviderError("Couldn't download the generated image.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      return { bytes, contentType: sniffImageType(bytes) ?? file.headers.get("content-type") ?? "image/png" };
    },
  };
}
