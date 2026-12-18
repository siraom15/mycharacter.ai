import Image from "next/image";
import Link from "next/link";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { getRich, getT } from "@/lib/i18n/server";

interface AuthShellProps {
  lang: string;
  title: string;
  description: string;
  /** Which portrait of Marry sits beside the form. */
  portrait: { src: string; alt: string };
  children: React.ReactNode;
}

/** Settled: a character on a torn sheet beside the form, both centred in the screen. */
export function AuthShell({ lang, title, description, portrait, children }: AuthShellProps) {
  const t = getT(lang);
  const terms = getRich(lang)("auth.terms", {
    terms: (
      <Link href="/terms" className="link whitespace-nowrap">
        {t("auth.terms.terms")}
      </Link>
    ),
    privacy: (
      <Link href="/privacy" className="link whitespace-nowrap">
        {t("auth.terms.privacy")}
      </Link>
    ),
  });
  return (
    <section aria-labelledby="auth-head" className="flex min-h-dvh flex-col">
      <div className="container flex h-[var(--nav-height)] shrink-0 items-center justify-between gap-6">
        <Link href="/" className="wordmark" aria-label={t("common.home")}>
          MyCharacter.AI
        </Link>
        <LanguageSwitch variant="button" />
      </div>
      <div className="container grid flex-1 items-center gap-x-24 gap-y-10 pb-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="relative hidden justify-self-end lg:block">
          <div aria-hidden="true" className="sheet absolute inset-0 -translate-x-4 translate-y-5">
            <div className="h-full w-full rounded-card bg-sugar [background-image:var(--grain),var(--fibre)]" />
          </div>
          <div className="sheet relative">
            <div
              data-slot="auth"
              data-kind="product"
              data-alt="A character made with MyCharacter.AI"
              className="aspect-[4/5] h-[min(calc(100dvh-var(--nav-height)-var(--space-3xl)),680px)] max-w-full rounded-card"
            >
              <Image src={portrait.src} alt={portrait.alt} fill priority sizes="(min-width: 64rem) 560px, 0px" />
            </div>
          </div>
        </div>
        <div className="flex w-full max-w-[440px] flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h1 id="auth-head" className="text-3xl">
              {title}
            </h1>
            <p className="text-ink-2">{description}</p>
          </div>
          {children}
          <div className="text-sm text-ink-soft">{terms}</div>
        </div>
      </div>
    </section>
  );
}
