import { GenerateCharacter } from "@/components/character/generate-character";
import { PageHeader } from "@/components/paper/page-header";
import { getT, type LangParams } from "@/lib/i18n/server";

export default function GenerateCharacterPage({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <PageHeader title={t("character.generate.title")} description={t("character.generate.body")} tone="tan" seed={9} />
      <GenerateCharacter />
    </div>
  );
}
