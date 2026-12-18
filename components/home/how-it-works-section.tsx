import { STYLES } from "@/lib/image/styles";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/translate";

const STEPS = [
  { title: "home.how.1.title", body: "home.how.1.body" },
  { title: "home.how.2.title", body: "home.how.2.body" },
  { title: "home.how.3.title", body: "home.how.3.body" },
] as const;

/** The three steps, with the real list of styles. */
export function HowItWorksSection({ lang }: { lang: string }) {
  const t = getT(lang);
  return (
    <section aria-labelledby="how-head" className="py-[var(--section-gap-s)]" data-reveal>
      <div className="container flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <h2 id="how-head" className="text-section">
            {t("home.how.title")}
          </h2>
          <p className="text-lead text-ink-2">{t("home.how.body")}</p>
        </div>
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="paper-stock rise flex flex-col gap-3 rounded-card p-8 shadow-[var(--shadow-card)]"
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="font-display text-display-s font-semibold leading-none text-brand-deep num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="text-title">{t(step.title)}</h3>
              <p className="text-ink-2">{t(step.body)}</p>
              {i === 1 && (
                <ul className="mt-1 flex flex-wrap gap-2" aria-label={t("style.list")}>
                  {STYLES.map((s) => (
                    <li
                      key={s.id}
                      className="inline-flex min-h-[28px] items-center rounded-pill bg-paper-3 px-3 text-sm font-semibold text-ink-2"
                      title={t(`style.${s.id}.hint` as MessageKey)}
                    >
                      {t(`style.${s.id}` as MessageKey)}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
