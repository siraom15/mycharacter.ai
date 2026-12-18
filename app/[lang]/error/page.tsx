import Link from "next/link";
import { getT, type LangParams } from "@/lib/i18n/server";

export const dynamicParams = false;

export default function ErrorPage({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <div className="container flex min-h-dvh flex-col items-start justify-center gap-6">
      <h1 className="text-display-s">{t("errorPage.title")}</h1>
      <Link href="/auth/login" className="btn btn--primary">
        {t("errorPage.back")}
      </Link>
    </div>
  );
}
