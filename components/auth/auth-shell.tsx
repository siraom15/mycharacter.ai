import Image from "next/image";
import Link from "next/link";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { Garden } from "@/components/paper/garden";
import { Mat } from "@/components/paper/mat";
import { getRich, getT } from "@/lib/i18n/server";

interface AuthShellProps {
  lang: string;
  title: string;
  description: string;
  /** Which portrait of Marry sits beside the form. */
  portrait: { src: string; alt: string };
  children: React.ReactNode;
}

/** Sign in and sign up: the form on a sheet of card stock, Marry beside it, both standing in the garden. */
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
    <section aria-labelledby="auth-head" className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      <Garden className="-z-10 h-[200px] lg:h-[280px]" seed={14} />
      <div className="container flex h-[var(--nav-height)] shrink-0 items-center justify-between gap-6">
        <Link href="/" className="wordmark" aria-label={t("common.home")}>
          MyCharacter.AI
        </Link>
        <LanguageSwitch variant="button" />
      </div>
      <div className="container grid flex-1 items-center gap-x-20 gap-y-10 pb-24 pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)]">
        <Mat color="var(--color-sugar)" seed={33} amp={12} className="hidden w-full max-w-[480px] -rotate-2 justify-self-center p-6 lg:block">
          <div className="sheet">
            <div className="curl paper-stock rounded-card p-4">
              <div
                data-slot="auth"
                data-kind="product"
                data-alt="A character made with MyCharacter.AI"
                className="aspect-[5/6] w-full rounded-stock"
              >
                <Image src={portrait.src} alt={portrait.alt} fill priority sizes="(min-width: 64rem) 440px, 0px" />
              </div>
              <p className="pl-1 pt-3 text-2xl font-semibold leading-tight" lang="en">
                Marry
              </p>
            </div>
          </div>
        </Mat>
        <div className="sheet w-full max-w-[500px] justify-self-center">
          <div className="paper-stock flex flex-col gap-7 rounded-[28px] p-6 sm:p-10">
            <div className="flex flex-col gap-3">
              <h1 id="auth-head" className="text-3xl">
                {title}
              </h1>
              <p className="text-ink-2">{description}</p>
            </div>
            {children}
            <p className="text-sm text-ink-soft">{terms}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
