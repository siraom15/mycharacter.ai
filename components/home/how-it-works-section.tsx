import { ArrowUpTrayIcon, BookmarkIcon, ChevronDoubleUpIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { STYLES } from "@/lib/image/styles";
import { getT } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/translate";

/** The three steps, each a big coloured panel showing the thing itself beside its words. */
export function HowItWorksSection({ lang }: { lang: string }) {
  const t = getT(lang);
  const steps = [
    {
      title: t("home.how.1.title"),
      body: t("home.how.1.body"),
      panel: "bg-tan",
      demo: (
        <>
          <Tag>{t("story.name")}</Tag>
          <span className="tile tile--on self-start !text-[length:clamp(2.25rem,5vw,4.25rem)]">{t("home.how.1.sample")}</span>
          <p>{t("home.how.1.note")}</p>
        </>
      ),
    },
    {
      title: t("home.how.2.title"),
      body: t("home.how.2.body"),
      panel: "bg-[var(--color-mint)] text-brand-ink",
      demo: (
        <>
          <Tag>{t("character.description")}</Tag>
          <div className="paper-stock rounded-stock p-6 text-ink">
            <p className="text-2xl font-semibold leading-tight">{t("home.marry.description")}</p>
          </div>
          <ul className="flex flex-wrap gap-2" aria-label={t("style.list")}>
            {STYLES.map((s) => (
              <li
                key={s.id}
                className="paper-stock inline-flex min-h-[38px] items-center rounded-pill px-4 text-sm font-semibold text-ink"
                title={t(`style.${s.id}.hint` as MessageKey)}
              >
                {t(`style.${s.id}` as MessageKey)}
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      title: t("home.how.3.title"),
      body: t("home.how.3.body"),
      panel: "bg-sugar",
      demo: (
        <>
          <Tag>{t("nav.allStories")}</Tag>
          <div className="flex flex-wrap gap-4" aria-hidden="true">
            <span className="tile tile--on tile--blue gap-3">
              <ChevronDoubleUpIcon className="h-7 w-7" /> {t("story.upvote")}
            </span>
            <span className="tile tile--on gap-3">
              <BookmarkIcon className="h-7 w-7" /> {t("story.save")}
            </span>
            <span className="tile tile--on tile--coral gap-3">
              <ArrowUpTrayIcon className="h-7 w-7" /> {t("story.share")}
            </span>
          </div>
          <p>{t("home.stories.body")}</p>
        </>
      ),
    },
  ];

  return (
    <section aria-labelledby="how-head" className="py-[var(--section-gap-s)]">
      <div className="container flex flex-col gap-16">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between" data-reveal>
          <h2 id="how-head" className="text-section">
            {t("home.how.title")}
          </h2>
          <p className="max-w-[28ch] text-lead text-ink-2">{t("home.how.body")}</p>
        </div>
        <ol className="flex flex-col gap-16 lg:gap-24">
          {steps.map((step, i) => (
            <li key={step.title} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-x-16" data-reveal>
              <div
                className={cn(
                  "grained flex min-h-[360px] flex-col justify-between gap-8 rounded-[32px] p-6 sm:p-10 lg:col-span-7",
                  i === 1 && "lg:order-2",
                  step.panel,
                )}
              >
                {step.demo}
              </div>
              <div className="flex flex-col gap-4 lg:col-span-5">
                <h3 className="text-display-s leading-none">{step.title}</h3>
                <p className="max-w-[36ch] text-lead text-ink-2">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const Tag = ({ children }: { children: React.ReactNode }) => (
  <span className="paper-stock inline-flex min-h-[38px] items-center self-start rounded-pill px-4 text-sm font-semibold text-ink">
    {children}
  </span>
);
