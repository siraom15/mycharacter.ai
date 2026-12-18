"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { ComputerDesktopIcon, MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { useI18n } from "@/components/i18n/i18n-provider";

const OPTIONS = [
  { id: "light", label: "theme.light", icon: SunIcon },
  { id: "dark", label: "theme.dark", icon: MoonIcon },
  { id: "system", label: "theme.system", icon: ComputerDesktopIcon },
] as const;

/** Light, Dark or System as three pills (variant "pills"), or one icon button that cycles (variant "icon"). */
export function ThemeToggle({ variant = "pills" }: { variant?: "pills" | "icon" }) {
  const { theme, setTheme } = useTheme();
  const { t } = useI18n();
  // The stored theme is only known in the browser; render a stable placeholder until then.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const current = mounted ? (theme ?? "system") : "system";

  if (variant === "icon") {
    const i = OPTIONS.findIndex((o) => o.id === current);
    const nextOption = OPTIONS[(i + 1) % OPTIONS.length];
    const Icon = OPTIONS[i < 0 ? 2 : i].icon;
    return (
      <button
        type="button"
        className="btn btn--quiet btn--icon"
        onClick={() => setTheme(nextOption.id)}
        aria-label={t("theme.cycle", { current: t(OPTIONS[i < 0 ? 2 : i].label), next: t(nextOption.label) })}
        title={t("theme.current", { current: t(OPTIONS[i < 0 ? 2 : i].label) })}
      >
        <Icon className="h-6 w-6" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={t("theme.label")}>
      {OPTIONS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={current === id}
          className="pill gap-1.5 px-3"
          onClick={() => setTheme(id)}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {t(label)}
        </button>
      ))}
    </div>
  );
}
