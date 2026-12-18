import { GenerateCharacter } from "@/components/character/generate-character";
import { getT, type LangParams } from "@/lib/i18n/server";

export default function GenerateCharacterPage({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">{t("character.generate.title")}</h1>
        <p className="text-ink-2">{t("character.generate.body")}</p>
      </header>
      <GenerateCharacter />
    </div>
  );
}
