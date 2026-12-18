"use client";

import type { StyleOption } from "@/interface";
import { useI18n } from "@/components/i18n/i18n-provider";
import { useApi } from "@/lib/api/client";
import { useGenerationUsage } from "@/components/character/style-picker";

/** The three things to know, told with the app's real numbers (styles and the daily limit). */
export function HowItWorks() {
  const { t, styleLabel, styleHint } = useI18n();
  const { data: stylesData } = useApi<StyleOption[]>("/characters/styles", { revalidateIfStale: false });
  const { data: usageData } = useGenerationUsage();
  const styles = stylesData?.data ?? [];
  const limit = usageData?.data.limit;

  return (
    <ol className="grid gap-6 md:grid-cols-3">
      <li className="grained flex flex-col items-start gap-4 rounded-[32px] bg-tan p-6 sm:p-8">
        <span className="tile tile--on num" aria-hidden="true">
          1
        </span>
        <h3 className="text-2xl">{t("guide.1.title")}</h3>
        <p className="text-ink-2">
          {t("guide.1.body")}
        </p>
      </li>
      <li className="grained flex flex-col items-start gap-4 rounded-[32px] bg-meadow p-6 sm:p-8">
        <span className="tile tile--on tile--coral num" aria-hidden="true">
          2
        </span>
        <h3 className="text-2xl">{t("guide.2.title")}</h3>
        <p className="text-ink-2">
          {t("guide.2.body")}
        </p>
        {styles.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label={t("style.list")}>
            {styles.map((s) => (
              <li key={s.id} className="inline-flex min-h-[28px] items-center rounded-pill bg-stock px-3 text-sm font-semibold text-ink" title={styleHint(s.id)}>
                {styleLabel(s.id)}
              </li>
            ))}
          </ul>
        )}
        {limit ? (
          <p className="text-sm text-ink-2 num">
            {t("guide.2.limit", { limit })}
          </p>
        ) : null}
      </li>
      <li className="grained flex flex-col items-start gap-4 rounded-[32px] bg-sugar p-6 sm:p-8">
        <span className="tile tile--on tile--blue num" aria-hidden="true">
          3
        </span>
        <h3 className="text-2xl">{t("guide.3.title")}</h3>
        <p className="text-ink-2">
          {t("guide.3.body")}
        </p>
      </li>
    </ol>
  );
}
