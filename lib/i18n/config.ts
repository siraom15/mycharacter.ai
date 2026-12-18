/** The languages the site speaks. URLs are the same in both; the middleware picks the version. */
export const LANGS = ["en", "th"] as const;
export type Lang = (typeof LANGS)[number];

/** Remembers the language someone chose. Readable by the browser, since the switch sets it there. */
export const LANG_COOKIE = "mc_lang";

/** Locales for dates and numbers; undefined follows the browser's own region. */
export const LOCALES: Record<Lang, string | undefined> = { en: undefined, th: "th-TH" };

export const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANGS as readonly string[]).includes(v);

/** The saved choice, else Thai when the browser prefers it over English, else English. */
export function detectLang(cookie: string | undefined, acceptLanguage: string | null): Lang {
  if (isLang(cookie)) return cookie;
  const preferred = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { tag: tag.split("-")[0], q: q ? Number(q.slice(2)) || 0 : 1 };
    })
    .filter((l) => isLang(l.tag) && l.q > 0)
    .sort((a, b) => b.q - a.q)[0];
  return isLang(preferred?.tag) ? preferred.tag : "en";
}

/**
 * The lang attribute for text people wrote (names, descriptions). Thai needs taller lines and
 * no tight letter spacing even when the page around it is in English.
 */
export const langOf = (text: string | null | undefined): "th" | undefined =>
  text && /[\u0E00-\u0E7F]/.test(text) ? "th" : undefined;

/** The start of a text, never cutting a letter from the vowel or tone mark that sits on it. */
export function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  let end = max;
  while (end > 0 && /[\p{M}\uDC00-\uDFFF]/u.test(text[end])) end--;
  return `${text.slice(0, end)}…`;
}
