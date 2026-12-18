import Link from "next/link";
import { Garden } from "@/components/paper/garden";
import { getT } from "@/lib/i18n/server";
import { STYLES } from "@/lib/image/styles";
import { MarryCard } from "./marry-card";

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

/** The hero: the head and its actions beside Marry's card (the signature), over a paper garden. */
export function Band({ lang }: { lang: string }) {
  const t = getT(lang);
  return (
    <section
      className="relative isolate flex min-h-[calc(100dvh-var(--nav-height))] flex-col overflow-x-clip pb-[190px] lg:pb-[90px]"
      aria-labelledby="hero-head"
    >
      <Garden className="-z-10 h-[220px] lg:h-[300px]" />
      <div className="container grid flex-1 items-center gap-x-16 gap-y-12 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,600px)] lg:items-start lg:pt-10">
        <div className="flex flex-col items-start gap-6 lg:pt-10">
          <h1 id="hero-head" className="rise max-w-[11ch] text-display" style={delay(0)}>
            {t("home.hero.title")}
          </h1>
          <p className="rise max-w-[34ch] text-lead text-ink-2" style={delay(1)}>
            {t("home.hero.body")}
          </p>
          <div className="rise mt-2 flex flex-wrap gap-4" style={delay(2)}>
            <Link href="/auth/signup" className="btn btn--primary btn--lg">
              {t("home.hero.start")}
            </Link>
            <Link href="/app/all-story" className="btn btn--lg">
              {t("home.hero.explore")}
            </Link>
          </div>
        </div>
        <MarryCard styleCount={STYLES.length} />
      </div>
    </section>
  );
}
