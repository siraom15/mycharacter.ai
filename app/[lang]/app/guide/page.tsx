import Link from "next/link";
import { HowItWorks } from "@/components/onboarding/how-it-works";
import { getT, type LangParams } from "@/lib/i18n/server";

export default function GuidePage({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">{t("guide.title")}</h1>
        <p className="text-ink-2">{t("guide.body")}</p>
      </header>
      <HowItWorks />
      <div className="flex flex-wrap gap-3">
        <Link href="/app/my-story" className="btn btn--primary">
          {t("guide.myStories")}
        </Link>
        <Link href="/app/characters" className="btn">
          {t("guide.browse")}
        </Link>
      </div>
    </div>
  );
}
