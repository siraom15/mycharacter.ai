import Image from "next/image";
import Link from "next/link";
import { Sheet } from "@/components/paper/sheet";
import { getT } from "@/lib/i18n/server";

/** Public stories on the one pear field, led by Catie, a character from the community. */
export function StoryStats({ lang }: { lang: string }) {
  const t = getT(lang);
  return (
    <Sheet tone="pear" seed={61} aria-labelledby="public-stories-head">
      <div className="container grid items-center gap-x-16 gap-y-12 py-[var(--section-gap-s)] lg:grid-cols-12">
        <div className="flex flex-col items-start gap-6 lg:col-span-5">
          <h2 id="public-stories-head" className="text-display">
            {t("home.stories.title")}
          </h2>
          <p className="max-w-[30ch] text-lead">{t("home.stories.body")}</p>
          <Link href="/app/all-story" className="btn btn--lg mt-2">
            {t("home.stories.explore")}
          </Link>
        </div>
        <figure className="sheet mx-auto w-full max-w-[560px] rotate-2 lg:col-span-7 lg:justify-self-end">
          <div className="curl paper-stock flex flex-col gap-4 rounded-card p-5 text-ink">
            <div
              data-slot="public-story"
              data-kind="product"
              data-alt="A character from a public story"
              className="aspect-[5/4] w-full rounded-stock"
            >
              <Image src="/img/nerdcat.png" alt="Catie" fill sizes="(min-width: 64rem) 520px, 90vw" />
            </div>
            <figcaption className="flex items-baseline justify-between gap-4 pb-1 pl-1 pr-12">
              <span className="text-2xl font-semibold leading-tight">Catie</span>
              <span className="text-ink-soft">{t("home.catie.description")}</span>
            </figcaption>
          </div>
        </figure>
      </div>
    </Sheet>
  );
}
