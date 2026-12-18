import { Suspense } from "react";
import { Metadata } from "next";
import { CharacterGallery } from "@/components/character/character-gallery";
import { Loading } from "@/components/ui/loading";
import { getT, type LangParams } from "@/lib/i18n/server";

export function generateMetadata({ params }: LangParams): Metadata {
  const t = getT(params.lang);
  return { title: t("meta.characters"), description: t("meta.characters.description") };
}

export default function CharactersPage({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">{t("character.label")}</h1>
        <p className="text-ink-2">{t("character.gallery.body")}</p>
      </header>
      <Suspense fallback={<Loading type="card" />}>
        <CharacterGallery />
      </Suspense>
    </div>
  );
}
