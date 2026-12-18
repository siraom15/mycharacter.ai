import { Metadata } from "next";

import { UserSignupForm } from "@/components/auth/user-signup-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { getT, type LangParams } from "@/lib/i18n/server";

export const dynamicParams = false;

export function generateMetadata({ params }: LangParams): Metadata {
  const t = getT(params.lang);
  return { title: t("meta.signup"), description: t("meta.signup.description") };
}

export default function SignupPage({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <AuthShell
      lang={params.lang}
      title={t("auth.signup.title")}
      description={t("auth.subtitle")}
      portrait={{ src: "/img/demo2.png", alt: t("auth.portrait.forest") }}
    >
      <UserSignupForm />
    </AuthShell>
  );
}
