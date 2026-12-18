import Link from "next/link";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { Garden } from "@/components/paper/garden";
import { getT } from "@/lib/i18n/server";

const TILTS = [-2, 1, -1, 2, -1, 1, 2, -2, 1, -1, 2, -1, 1, -2];

/** The mast: the site's real links over the name, cut from pear paper and standing in the grass. */
export function Footer({ lang }: { lang: string }) {
  const t = getT(lang);
  return (
    <footer className="relative isolate overflow-x-clip pt-[var(--section-gap-s)]">
      <div className="container flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label={t("nav.footer")} className="flex flex-wrap gap-x-8 gap-y-3 font-semibold">
          <Link href="/app/all-story" className="link">
            {t("nav.allStories")}
          </Link>
          <Link href="/app/characters" className="link">
            {t("nav.characters")}
          </Link>
          <Link href="https://github.com/siraom15/mycharacter.ai/" target="_blank" className="link">
            GitHub
          </Link>
        </nav>
        <LanguageSwitch />
      </div>
      <p
        lang="en"
        aria-label="MyCharacter.AI"
        className="sheet container mt-12 flex justify-center pb-[1.5vw] font-display text-[12.4vw] font-semibold leading-[1.1] tracking-[var(--tracking-display)] text-brand 2xl:text-[12rem]"
      >
        {"MyCharacter.AI".split("").map((ch, i) => (
          <span key={i} aria-hidden="true" className="inline-block" style={{ rotate: `${TILTS[i]}deg` }}>
            {ch}
          </span>
        ))}
      </p>
      <div className="relative -mt-[5.5vw] h-[90px] 2xl:-mt-20">
        <Garden variant="low" plants={false} seed={31} className="h-full" />
      </div>
    </footer>
  );
}
