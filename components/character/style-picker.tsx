"use client";

import type { GenerationUsage, StyleOption } from "@/interface";
import { useApi } from "@/lib/api/client";

interface StylePickerProps {
  value: string | null;
  onChange: (id: string) => void;
  disabled?: boolean;
}

/** Choose the art style a character is generated in. Defaults to the API's default style. */
export function StylePicker({ value, onChange, disabled }: StylePickerProps) {
  const { data } = useApi<StyleOption[]>("/characters/styles", { revalidateIfStale: false });
  const styles = data?.data ?? [];
  const selected = value ?? (data?.meta as { default?: string } | undefined)?.default ?? null;

  if (styles.length === 0) return null;

  return (
    <fieldset className="grid gap-3" disabled={disabled}>
      <legend className="mb-3 text-sm font-semibold text-ink-2">Style</legend>
      <div className="flex flex-wrap gap-2">
        {styles.map((style) => (
          <button
            key={style.id}
            type="button"
            title={style.description}
            aria-pressed={selected === style.id}
            onClick={() => onChange(style.id)}
            className="pill"
          >
            {style.label}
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
  if (!usage) return null;
  if (usage.remaining === 0) {
    const when = usage.resets_at
      ? new Date(usage.resets_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
      : null;
    return (
      <p className="text-sm text-[var(--color-error)]">
        You&apos;ve used all {usage.limit} generations for today{when ? `. More at ${when}.` : "."}
      </p>
    );
  }
  return (
    <p className="text-sm text-ink-soft num">
      {usage.remaining} of {usage.limit} generations left today
    </p>
  );
}
