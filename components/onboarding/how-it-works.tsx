"use client";

import type { StyleOption } from "@/interface";
import { useApi } from "@/lib/api/client";
import { useGenerationUsage } from "@/components/character/style-picker";

/** The three things to know, told with the app's real numbers (styles and the daily limit). */
export function HowItWorks() {
  const { data: stylesData } = useApi<StyleOption[]>("/characters/styles", { revalidateIfStale: false });
  const { data: usageData } = useGenerationUsage();
  const styles = stylesData?.data ?? [];
  const limit = usageData?.data.limit;

  return (
    <ol className="grid gap-6 md:grid-cols-3">
      <li className="paper-stock flex flex-col gap-3 rounded-card p-6 shadow-[var(--shadow-card)]">
        <span className="font-display text-3xl font-semibold text-brand-deep num" aria-hidden="true">
          1
        </span>
        <h3 className="text-xl">Start a story</h3>
        <p className="text-ink-2">
          Name the book, film or world your characters come from. Stories start private; turn on Public Mode when you
          want to share one.
        </p>
      </li>
      <li className="paper-stock flex flex-col gap-3 rounded-card p-6 shadow-[var(--shadow-card)]">
        <span className="font-display text-3xl font-semibold text-brand-deep num" aria-hidden="true">
          2
        </span>
        <h3 className="text-xl">Describe a character</h3>
        <p className="text-ink-2">
          Write what they look like, pick a style, then generate. Regenerate until it feels right and save it to your
          story.
        </p>
        {styles.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Styles">
            {styles.map((s) => (
              <li key={s.id} className="inline-flex min-h-[28px] items-center rounded-pill bg-paper-3 px-3 text-sm font-semibold text-ink-2" title={s.description}>
                {s.label}
              </li>
            ))}
          </ul>
        )}
        {limit ? (
          <p className="text-sm text-ink-soft num">
            You get {limit} generations a day. Ones that fail don&apos;t count.
          </p>
        ) : null}
      </li>
      <li className="paper-stock flex flex-col gap-3 rounded-card p-6 shadow-[var(--shadow-card)]">
        <span className="font-display text-3xl font-semibold text-brand-deep num" aria-hidden="true">
          3
        </span>
        <h3 className="text-xl">Explore and share</h3>
        <p className="text-ink-2">
          Browse public stories and the character gallery, upvote and save the ones you like, and share a story&apos;s
          link with friends.
        </p>
      </li>
    </ol>
  );
}
