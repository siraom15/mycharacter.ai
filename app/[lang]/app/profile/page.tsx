import AccountForm from "@/components/profile/account-form";
import { getT, type LangParams } from "@/lib/i18n/server";

export default function Account({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">{t("profile.title")}</h1>
        <p className="text-ink-2">{t("profile.body")}</p>
      </header>
      <AccountForm />
    </div>
  );
}
