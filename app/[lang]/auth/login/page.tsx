import { Metadata } from "next";

import { UserAuthForm } from "@/components/auth/user-auth-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { getT, type LangParams } from "@/lib/i18n/server";

export const dynamicParams = false;

export function generateMetadata({ params }: LangParams): Metadata {
  const t = getT(params.lang);
  return { title: t("meta.login"), description: t("meta.login.description") };
}

export default function AuthenticationPage({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <AuthShell
      lang={params.lang}
      title={t("auth.login.title")}
      description={t("auth.subtitle")}
      portrait={{ src: "/img/demo1.png", alt: t("auth.portrait") }}
    >
      <UserAuthForm />
    </AuthShell>
  );
}
