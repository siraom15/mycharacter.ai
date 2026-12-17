"use client";

import type { GenerationUsage, StyleOption } from "@/interface";
import { useApi } from "@/lib/api/client";
import { cn } from "@/lib/utils";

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
    <fieldset className="grid gap-2" disabled={disabled}>
      <legend className="text-sm font-medium leading-none mb-2">Style</legend>
      <div className="grid grid-cols-3 gap-2">
        {styles.map((style) => (
          <button
            key={style.id}
            type="button"
            title={style.description}
            aria-pressed={selected === style.id}
            onClick={() => onChange(style.id)}
            className={cn(
              "rounded-md border px-2 py-1.5 text-sm transition-colors disabled:opacity-50",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected === style.id ? "border-teal-500 bg-teal-50 font-medium" : "hover:bg-muted",
            )}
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
      <p className="text-xs text-destructive">
        You&apos;ve used all {usage.limit} generations for today{when ? `. More at ${when}.` : "."}
      </p>
    );
  }
  return (
    <p className="text-xs text-muted-foreground">
      {usage.remaining} of {usage.limit} generations left today
    </p>
  );
}
