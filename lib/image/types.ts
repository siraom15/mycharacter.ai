export interface GenerateRequest {
  /** The full prompt, already built from the user's description and style. */
  prompt: string;
  /** Only sent to providers whose model accepts a seed. */
  seed?: number;
  /** Abort when the route is about to time out. */
  signal?: AbortSignal;
}

export interface GenerateResult {
  bytes: Uint8Array;
  contentType: string;
}

export interface ImageProvider {
  /** Short id stored with each generation, e.g. "cloudflare". */
  id: string;
  /** Model id stored with each generation. */
  model: string;
  /** Whether the provider charges per image. */
  paid: boolean;
  /** Whether the model accepts a seed, so an image can be reproduced. */
  supportsSeed: boolean;
  generate(req: GenerateRequest): Promise<GenerateResult>;
}

/** Thrown by providers; `retryable` means the user can simply try again. */
export class ProviderError extends Error {
  constructor(
    message: string,
    public retryable = true,
    public status?: number,
    /** "content_filtered": the provider's safety filter blocked the prompt or image. */
    public kind?: "content_filtered",
  ) {
    super(message);
  }
}
