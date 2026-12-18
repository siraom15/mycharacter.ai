"use client";

import Link from "next/link";
import { Garden } from "@/components/paper/garden";
import { useI18n } from "@/components/i18n/i18n-provider";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="container relative isolate flex min-h-dvh max-w-none flex-col items-start justify-center gap-6 pb-[260px]">
      <Garden className="-z-10 h-[300px]" seed={5} />
      <h1 className="text-display">{t("notFound.title")}</h1>
      <p className="text-lead text-ink-2">{t("notFound.body")}</p>
      <Link href="/" className="btn btn--primary btn--lg">
        {t("notFound.home")}
      </Link>
    </div>
  );
}
