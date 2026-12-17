import { ok, route } from "@/lib/api/http";
import { DEFAULT_STYLE, STYLES } from "@/lib/image/styles";
import type { StyleOption } from "@/interface";

/** GET /api/v1/characters/styles — the art styles a character can be generated in. */
export const GET = route(async () => {
  const styles: StyleOption[] = STYLES.map(({ id, label, description }) => ({ id, label, description }));
  return ok(styles, { meta: { default: DEFAULT_STYLE } });
});
