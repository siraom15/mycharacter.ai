import { Suspense } from "react";
import { Metadata } from "next";
import { WelcomeFlow } from "@/components/onboarding/welcome-flow";
import { getT, type LangParams } from "@/lib/i18n/server";

export function generateMetadata({ params }: LangParams): Metadata {
  const t = getT(params.lang);
  return { title: t("meta.welcome"), description: t("meta.welcome.description") };
}

export default function WelcomePage() {
  return (
    <Suspense>
      <WelcomeFlow />
    </Suspense>
  );
}
