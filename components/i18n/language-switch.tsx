"use client";

import { LANG_COOKIE, type Lang } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";

// Each language is named in itself, so people can find theirs whatever the page is in.
const OPTIONS: { id: Lang; label: string; short: string }[] = [
  { id: "en", label: "English", short: "EN" },
  { id: "th", label: "ไทย", short: "ไทย" },
];

function choose(lang: Lang) {
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax${secure}`;
  // A full reload: the address stays the same, so the router would reuse pages in the old language.
  window.location.reload();
}

/** English or Thai, as two pills (sidebar) or one button that goes to the other language (top bars). */
export function LanguageSwitch({ variant = "pills" }: { variant?: "pills" | "button" }) {
  const { lang, t } = useI18n();

  if (variant === "button") {
    const other = OPTIONS.find((o) => o.id !== lang)!;
    return (
      <button type="button" lang={other.id} className="btn btn--quiet btn--sm max-sm:px-2" title={other.label} onClick={() => choose(other.id)}>
        <span aria-hidden="true">{other.short}</span>
        <span className="visually-hidden">{other.label}</span>
      </button>
    );
  }

  return (
    <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={t("lang.label")}>
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          lang={o.id}
          aria-checked={lang === o.id}
          className="pill px-3"
          onClick={() => o.id !== lang && choose(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
