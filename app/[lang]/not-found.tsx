"use client";

import Link from "next/link";
import { useI18n } from "@/components/i18n/i18n-provider";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="container flex min-h-dvh flex-col items-start justify-center gap-6">
      <h1 className="text-display-s">{t("notFound.title")}</h1>
      <p className="text-lead text-ink-2">{t("notFound.body")}</p>
      <Link href="/" className="btn btn--primary">
        {t("notFound.home")}
      </Link>
    </div>
  );
}
