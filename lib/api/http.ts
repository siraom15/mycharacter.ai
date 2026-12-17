import { NextResponse, type NextRequest } from "next/server";
import { ZodError, type ZodType, type ZodTypeDef } from "zod";
import type { ApiErrorBody } from "@/interface";

/** A zod schema with output type T; its input may differ (defaults, coercion). */
type Schema<T> = ZodType<T, ZodTypeDef, unknown>;

/** An error the API turns into a JSON error response with this status and code. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const notFound = (what = "Resource") =>
  new ApiError(404, "not_found", `${what} not found.`);

export function ok<T>(data: T, init?: { status?: number; meta?: object }) {
  const body = init?.meta ? { data, meta: init.meta } : { data };
  return NextResponse.json(body, { status: init?.status ?? 200 });
}

export function noContent() {
  return new NextResponse(null, { status: 204 });
}

function errorResponse(status: number, code: string, message: string, details?: unknown) {
  const body: ApiErrorBody = { error: { code, message, ...(details ? { details } : {}) } };
  return NextResponse.json(body, { status });
}

/** Map a Supabase/PostgREST error to an ApiError. */
export function fromSupabase(error: { code?: string; message: string }, what = "Resource"): ApiError {
  switch (error.code) {
    case "PGRST116":
      return notFound(what);
    case "42501":
      return new ApiError(403, "forbidden", "You don't have permission to do that.");
    case "23505":
      return new ApiError(409, "conflict", "That already exists.");
    case "23503":
      return notFound(what);
    case "22P02":
      return new ApiError(400, "invalid_id", "The id is not valid.");
    default:
      console.error("[api] supabase error", error);
      return new ApiError(500, "database_error", "Something went wrong on our side. Please try again.");
  }
}

type Handler<P> = (req: NextRequest, ctx: { params: P }) => Promise<Response>;

/** Wrap a route handler so thrown ApiErrors and validation errors become JSON error responses. */
export function route<P = Record<string, never>>(handler: Handler<P>): Handler<P> {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (error) {
      // Next.js signals dynamic rendering, redirects and notFound() by throwing; let those through.
      const digest = (error as { digest?: unknown } | null)?.digest;
      if (typeof digest === "string" && /^(DYNAMIC_SERVER_USAGE|NEXT_REDIRECT|NEXT_NOT_FOUND)/.test(digest)) {
        throw error;
      }
      if (error instanceof ApiError) {
        return errorResponse(error.status, error.code, error.message, error.details);
      }
      if (error instanceof ZodError) {
        return errorResponse(400, "validation_error", "Some fields are missing or invalid.", error.flatten());
      }
      console.error("[api] unhandled error", error);
      return errorResponse(500, "internal_error", "Something went wrong on our side. Please try again.");
    }
  };
}

/** Parse and validate a JSON request body. */
export async function readJson<T>(req: NextRequest, schema: Schema<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, "invalid_json", "The request body must be valid JSON.");
  }
  return schema.parse(body);
}

/** Parse and validate the URL query string. */
export function readQuery<T>(req: NextRequest, schema: Schema<T>): T {
  return schema.parse(Object.fromEntries(req.nextUrl.searchParams));
}
