import { Suspense } from "react";
import { Metadata } from "next";
import { CharacterGallery } from "@/components/character/character-gallery";
import { Loading } from "@/components/ui/loading";

export const metadata: Metadata = {
  title: "Characters | MyCharacter.AI",
  description: "Browse characters from public stories on MyCharacter.AI.",
};

export default function CharactersPage() {
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">Characters</h1>
        <p className="text-ink-2">Characters from public stories, newest first.</p>
      </header>
      <Suspense fallback={<Loading type="card" />}>
        <CharacterGallery />
      </Suspense>
    </div>
  );
}
