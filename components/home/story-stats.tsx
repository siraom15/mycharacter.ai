import Image from "next/image";
import { StoryWaveBottom } from "./story-wave-bottom";
import { StoryWaveTop } from "./story-wave-top";
import { getT } from "@/lib/i18n/server";

/** Public stories on a torn yellow sheet (the old yellow band), led by Catie, a character from the community. */
export function StoryStats({ lang }: { lang: string }) {
  const t = getT(lang);
  return (
    <section aria-labelledby="public-stories-head" className="relative mt-[var(--section-gap-s)]" data-reveal>
      <StoryWaveTop />
      <div className="paper-sun py-[var(--section-gap-s)]">
        <div className="container grid items-center gap-y-10 gap-x-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <figure className="sheet mx-auto w-full max-w-[560px] lg:order-2">
            <div className="paper-stock flex flex-col gap-4 rounded-card p-5 text-ink">
              <div
                data-slot="public-story"
                data-kind="product"
                data-alt="A character from a public story"
                className="aspect-square w-full rounded-stock"
              >
                <Image src="/img/nerdcat.png" alt="Catie" fill sizes="(min-width: 64rem) 520px, 90vw" />
              </div>
              <figcaption className="flex items-baseline justify-between gap-4 px-1 pb-1">
                <span className="text-title font-semibold leading-tight">Catie</span>
                <span className="text-ink-2">{t("home.catie.description")}</span>
              </figcaption>
            </div>
          </figure>
          <div className="flex flex-col gap-6 lg:order-1">
            <h2 id="public-stories-head" className="text-display-s text-sun-ink">
              {t("home.stories.title")}
            </h2>
            <p className="text-lead max-w-[40ch] text-sun-ink">{t("home.stories.body")}</p>
            <div>
              <a href="/app/all-story" className="btn btn--ink btn--lg">
                {t("home.stories.explore")}
              </a>
            </div>
          </div>
        </div>
      </div>
      <StoryWaveBottom />
    </section>
  );
}
