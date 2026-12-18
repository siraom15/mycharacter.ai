"use client";

import useSWR, { useSWRConfig, type SWRConfiguration } from "swr";
import type { ApiErrorBody, ApiSuccess } from "@/interface";

/** Error thrown by apiFetch; `message` is safe to show to the user. */
export class ApiClientError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

/** Call an /api/v1 endpoint and return the full `{ data, meta }` body. */
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<ApiSuccess<T>> {
  const isForm = typeof FormData !== "undefined" && init.body instanceof FormData;
  const res = await fetch(`/api/v1${path}`, {
    ...init,
    headers: {
      ...(init.body && !isForm ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });

  if (res.status === 204) return { data: undefined as T };

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = (body as ApiErrorBody | null)?.error;
    throw new ApiClientError(
      res.status,
      err?.code ?? "network_error",
      err?.message ?? "We couldn't reach the server. Check your connection and try again.",
      err?.details,
    );
  }
  return body as ApiSuccess<T>;
}

/** Call an /api/v1 endpoint and return just `data`. */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return (await apiRequest<T>(path, init)).data;
}

export const jsonBody = (value: unknown) => JSON.stringify(value);

/** SWR hook for GET endpoints. Pass null as the path to skip fetching. */
export function useApi<T>(path: string | null, config?: SWRConfiguration) {
  return useSWR<ApiSuccess<T>, ApiClientError>(path, (p: string) => apiRequest<T>(p), {
    revalidateOnFocus: false,
    ...config,
  });
}

/** Cached story lists: public stories, mine, saved, and the character gallery. */
const STORY_LIST_KEY = /^\/(stories\?|me\/stories|me\/saved|characters\?)/;

/**
 * Refresh every cached story list after a story is created, edited, deleted, saved or unsaved,
 * so lists never show a story that is gone (or miss a new one) until the next reload.
 */
export function useRefreshStoryLists() {
  const { mutate } = useSWRConfig();
  return () => mutate((key) => typeof key === "string" && STORY_LIST_KEY.test(key));
}
