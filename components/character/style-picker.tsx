"use client";

import type { GenerationUsage, StyleOption } from "@/interface";
import { Skeleton } from "@/components/ui/skeleton";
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
  const { data, error } = useApi<StyleOption[]>("/characters/styles", { revalidateIfStale: false });
  const styles = data?.data ?? [];
  const selected = value ?? (data?.meta as { default?: string } | undefined)?.default ?? null;

  if (!data && !error) {
    return (
      <div className="grid gap-3">
        <span className="text-sm font-semibold text-ink-2">{t("character.style")}</span>
        <PillSkeletons count={6} />
      </div>
    );
  }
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

/** Holds the room of a row of choices while they load. */
export function PillSkeletons({ count }: { count: number }) {
  return (
    <div className="flex flex-wrap gap-2.5" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-[46px]" style={{ width: 84 + ((i * 29) % 44) }} />
      ))}
    </div>
  );
}

/** "N generations left today", from GET /me/usage. */
export function useGenerationUsage() {
  return useApi<GenerationUsage>("/me/usage");
}

export function UsageNote({ usage, isLoading }: { usage?: GenerationUsage; isLoading?: boolean }) {
  const { t, time } = useI18n();
  if (!usage) return isLoading ? <Skeleton className="h-5 w-52" aria-hidden="true" /> : null;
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
