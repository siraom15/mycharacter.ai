import { Suspense } from "react";
import { Metadata } from "next";
import { CharacterGallery } from "@/components/character/character-gallery";
import { Loading } from "@/components/ui/loading";
import { PageHeader } from "@/components/paper/page-header";
import { getT, type LangParams } from "@/lib/i18n/server";

export function generateMetadata({ params }: LangParams): Metadata {
  const t = getT(params.lang);
  return { title: t("meta.characters"), description: t("meta.characters.description") };
}

export default function CharactersPage({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <PageHeader title={t("character.label")} description={t("character.gallery.body")} tone="meadow" seed={17} />
      <Suspense fallback={<Loading type="cards" label={t("character.loading")} />}>
        <CharacterGallery />
      </Suspense>
    </div>
  );
}
