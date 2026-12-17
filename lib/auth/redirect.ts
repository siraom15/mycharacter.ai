/** Where people land after signing in, unless a safe ?next= path says otherwise. */
export const DEFAULT_AFTER_SIGN_IN = "/app/my-story";

/** Only same-site paths are followed, so a crafted link can't send someone to another site. */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return DEFAULT_AFTER_SIGN_IN;
  return next;
}
