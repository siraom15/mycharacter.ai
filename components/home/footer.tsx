import Link from "next/link";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { getT } from "@/lib/i18n/server";

/** The mast: the wordmark large over the site's real links. */
export function Footer({ lang }: { lang: string }) {
  const t = getT(lang);
  return (
    <footer className="pt-[var(--section-gap)] pb-16">
      <div className="container flex flex-col gap-10">
        <p lang="en" className="font-display text-display font-semibold leading-none tracking-[var(--tracking-display)]">
          MyCharacter.AI
        </p>
        <div className="flex flex-col gap-6 border-t border-rule pt-6 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label={t("nav.footer")} className="flex flex-wrap gap-6">
            <Link href="/app/all-story" className="link">
              {t("nav.app")}
            </Link>
            <Link href="https://github.com/siraom15/mycharacter.ai/" target="_blank" className="link">
              GitHub
            </Link>
          </nav>
          <LanguageSwitch />
        </div>
      </div>
    </footer>
  );
}
