import AccountForm from "@/components/profile/account-form";
import { PageHeader } from "@/components/paper/page-header";
import { getT, type LangParams } from "@/lib/i18n/server";

export default function Account({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <PageHeader title={t("profile.title")} description={t("profile.body")} tone="meadow" seed={29} />
      <AccountForm />
    </div>
  );
}
