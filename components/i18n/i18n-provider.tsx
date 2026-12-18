"use client";

import { createContext, useContext, useMemo } from "react";
import { LOCALES, type Lang } from "@/lib/i18n/config";
import { makeRich, makeT, type MessageKey, type Messages } from "@/lib/i18n/translate";
import { ApiClientError } from "@/lib/api/client";

function build(lang: Lang, dict: Messages) {
  const t = makeT(dict);
  const locale = LOCALES[lang];
  return {
    lang,
    t,
    rich: makeRich(dict),
    /** Text for a failed request: the API's own message in English, our translation by code otherwise. */
    errorText: (err: unknown): string => {
      if (lang === "en") return err instanceof Error ? err.message : t("common.tryAgainSentence");
      const key = err instanceof ApiClientError ? (`error.${err.code}` as MessageKey) : null;
      return key && dict[key] ? t(key) : t("common.tryAgainSentence");
    },
    /** A style's name and one-line description, by id. */
    styleLabel: (id: string) => dict[`style.${id}` as MessageKey] ?? id,
    styleHint: (id: string) => dict[`style.${id}.hint` as MessageKey] ?? "",
    number: (n: number) => n.toLocaleString(locale),
    date: (iso: string) => new Date(iso).toLocaleDateString(locale),
    time: (iso: string) => new Date(iso).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" }),
  };
}

const I18nContext = createContext<ReturnType<typeof build> | null>(null);

/** Gives Client Components the page's language. Only that language's messages reach the browser. */
export function I18nProvider({ lang, dict, children }: { lang: Lang; dict: Messages; children: React.ReactNode }) {
  const value = useMemo(() => build(lang, dict), [lang, dict]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}
