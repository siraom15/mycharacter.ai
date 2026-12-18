import Link from "next/link";
import { getT } from "@/lib/i18n/server";

/** The close: the page's one action again. */
export function StartBand({ lang }: { lang: string }) {
  const t = getT(lang);
  return (
    <section aria-labelledby="start-head" className="py-[var(--section-gap-s)]" data-reveal>
      <div className="container">
        <div className="paper-stock flex flex-col items-start gap-6 rounded-card p-10 shadow-[var(--shadow-card)] md:flex-row md:items-center md:justify-between md:p-16">
          <div className="flex flex-col gap-3">
            <h2 id="start-head" className="text-section">
              {t("home.start.title")}
            </h2>
            <p className="text-lead text-ink-2">{t("home.start.body")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/auth/signup" className="btn btn--primary btn--lg">
              {t("home.start.signup")}
            </Link>
            <Link href="/auth/login" className="btn btn--lg">
              {t("common.signIn")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
