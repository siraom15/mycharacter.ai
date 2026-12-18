import Link from "next/link";
import { Garden } from "@/components/paper/garden";
import { getT, type LangParams } from "@/lib/i18n/server";

export const dynamicParams = false;

export default function ErrorPage({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <div className="container relative isolate flex min-h-dvh max-w-none flex-col items-start justify-center gap-6 pb-[260px]">
      <Garden className="-z-10 h-[300px]" seed={5} />
      <h1 className="text-display">{t("errorPage.title")}</h1>
      <Link href="/auth/login" className="btn btn--primary btn--lg">
        {t("errorPage.back")}
      </Link>
    </div>
  );
}
