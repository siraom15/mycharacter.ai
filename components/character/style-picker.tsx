"use client";

import type { GenerationUsage, StyleOption } from "@/interface";
import { useApi } from "@/lib/api/client";
import { useI18n } from "@/components/i18n/i18n-provider";

// Each style pops into its own accent when it is the chosen one.
const TONES = ["", "tile--coral", "tile--mint", "tile--blue"];

interface StylePickerProps {
  value: string | null;
  onChange: (id: string) => void;
  disabled?: boolean;
}

/** Choose the art style a character is generated in. Defaults to the API's default style. */
export function StylePicker({ value, onChange, disabled }: StylePickerProps) {
  const { t, styleLabel, styleHint } = useI18n();
  const { data } = useApi<StyleOption[]>("/characters/styles", { revalidateIfStale: false });
  const styles = data?.data ?? [];
  const selected = value ?? (data?.meta as { default?: string } | undefined)?.default ?? null;

  if (styles.length === 0) return null;

  return (
    <fieldset className="grid gap-3" disabled={disabled}>
      <legend className="mb-3 text-sm font-semibold text-ink-2">{t("character.style")}</legend>
      <div className="flex flex-wrap gap-2.5">
        {styles.map((style, i) => (
          <button
            key={style.id}
            type="button"
            title={styleHint(style.id)}
            aria-pressed={selected === style.id}
            onClick={() => onChange(style.id)}
            className={`tile ${TONES[i % TONES.length]} !text-[length:var(--text-md)]`}
          >
            {styleLabel(style.id)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** "N generations left today", from GET /me/usage. */
export function useGenerationUsage() {
  return useApi<GenerationUsage>("/me/usage");
}

export function UsageNote({ usage }: { usage?: GenerationUsage }) {
  const { t, time } = useI18n();
  if (!usage) return null;
  if (usage.remaining === 0) {
    return (
      <p className="text-sm text-[var(--color-error)]">
        {usage.resets_at
          ? t("usage.noneUntil", { limit: usage.limit, time: time(usage.resets_at) })
          : t("usage.none", { limit: usage.limit })}
      </p>
    );
  }
  return (
    <p className="text-sm text-ink-soft num">
      {t("usage.left", { remaining: usage.remaining, limit: usage.limit })}
    </p>
  );
}
