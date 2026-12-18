import type { SupabaseClient } from "@supabase/supabase-js";
import { ApiError } from "./http";
import { IMAGE_TYPES, MAX_UPLOAD_BYTES } from "./schemas";

export type Bucket = "images" | "avatars";

const SIGNED_URL_SECONDS = 60 * 60;

/** Paths that are not storage objects: bundled images under /public, or full URLs. */
const isStaticPath = (path: string) => path.startsWith("/") || /^https?:\/\//.test(path);

/**
 * Signed URLs reused across requests on this server instance. Both buckets are readable by
 * anyone (storage policy), so a URL signed for one caller reveals nothing to another. Reusing
 * them saves a Storage round trip and, because the URL stays the same, lets browsers and the
 * Next.js image optimizer cache the picture instead of fetching it again.
 */
const signedCache = new Map<string, { url: string; expiresAt: number }>();
const REUSE_MARGIN_MS = 10 * 60 * 1000; // hand out a cached URL only while it has 10+ minutes left
const CACHE_LIMIT = 5000;

function cached(bucket: Bucket, path: string): string | null {
  const hit = signedCache.get(`${bucket}/${path}`);
  if (!hit) return null;
  if (hit.expiresAt - Date.now() < REUSE_MARGIN_MS) {
    signedCache.delete(`${bucket}/${path}`);
    return null;
  }
  return hit.url;
}

/** Forget a path's URL, e.g. after its file is replaced or removed. */
export function forgetSignedUrl(bucket: Bucket, path: string) {
  signedCache.delete(`${bucket}/${path}`);
}

/**
 * Turn storage paths into URLs the client can load directly.
 * Buckets are private, so uncached paths are signed in one batch per bucket.
 */
export async function resolveUrls(
  supabase: SupabaseClient,
  bucket: Bucket,
  paths: (string | null | undefined)[],
): Promise<Map<string, string>> {
  const urls = new Map<string, string>();
  const toSign: string[] = [];
  for (const path of Array.from(new Set(paths))) {
    if (!path) continue;
    if (isStaticPath(path)) {
      urls.set(path, path);
      continue;
    }
    const hit = cached(bucket, path);
    if (hit) urls.set(path, hit);
    else toSign.push(path);
  }
  if (toSign.length === 0) return urls;

  const { data, error } = await supabase.storage.from(bucket).createSignedUrls(toSign, SIGNED_URL_SECONDS);
  if (error) {
    console.error("[api] could not sign storage urls", error);
    return urls;
  }
  const expiresAt = Date.now() + SIGNED_URL_SECONDS * 1000;
  if (signedCache.size > CACHE_LIMIT) signedCache.clear();
  for (const item of data) {
    if (item.path && item.signedUrl) {
      urls.set(item.path, item.signedUrl);
      signedCache.set(`${bucket}/${item.path}`, { url: item.signedUrl, expiresAt });
    }
  }
  return urls;
}

export async function resolveUrl(supabase: SupabaseClient, bucket: Bucket, path: string | null) {
  if (!path) return null;
  return (await resolveUrls(supabase, bucket, [path])).get(path) ?? null;
}

const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

/** Upload bytes under the user's own folder (`<user id>/<folder>/<random>.<ext>`) and return the path. */
export async function uploadToUserFolder(
  supabase: SupabaseClient,
  bucket: Bucket,
  userId: string,
  folder: string,
  body: Blob | ArrayBuffer,
  contentType: string,
): Promise<string> {
  const path = `${userId}/${folder}/${crypto.randomUUID()}.${EXTENSIONS[contentType] ?? "png"}`;
  const { error } = await supabase.storage.from(bucket).upload(path, body, { contentType, upsert: false });
  if (error) {
    console.error("[api] upload failed", error);
    throw new ApiError(502, "upload_failed", "We couldn't save the image. Please try again.");
  }
  return path;
}

/** Read and check the `file` field of a multipart upload. */
export async function readImageUpload(form: FormData): Promise<File> {
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new ApiError(400, "file_required", "Choose an image to upload.");
  }
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) {
    throw new ApiError(415, "unsupported_type", "Upload a PNG, JPEG, WebP or GIF image.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ApiError(413, "file_too_large", "Images can be up to 5 MB.");
  }
  return file;
}

/** True when the path belongs to this user's folder, so it can be attached to their records. */
export const isOwnPath = (userId: string, path: string) => path.startsWith(`${userId}/`);
