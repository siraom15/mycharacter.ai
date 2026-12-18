"use client";

import { Character } from "@/interface";
import React, { useState } from "react";
import { CharacterDetailDialog } from "./character-detail-dialog";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Loading } from "../ui/loading";
import { EmptyPlaceholder } from "../ui/empty-placeholder";
import { CharacterCreationDialog } from "./character-creation-dialog";
import { useI18n } from "@/components/i18n/i18n-provider";

interface CharacterListProps extends React.HTMLAttributes<HTMLDivElement> {
  storyId: string;
  characters: Character[];
  isLoading: boolean;
  showCreateCharacter?: boolean;
  onCharacterCreated?: (character: Character) => void;
  onCharacterUpdated?: (character: Character) => void;
  onCharacterDeleted?: (id: string) => void;
}

export const CharacterList = ({
  storyId,
  characters,
  isLoading,
  showCreateCharacter,
  onCharacterCreated,
  onCharacterUpdated,
  onCharacterDeleted,
}: CharacterListProps) => {
  const { t } = useI18n();
  const [search, setSearch] = useState<string>("");

  const filteredCharacters = characters.filter((character) =>
    character.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl num">{t("character.count", { n: filteredCharacters.length })}</h2>
        <div className="flex w-full max-w-sm items-center gap-2">
          <label htmlFor="character-search" className="visually-hidden">
            {t("character.search")}
          </label>
          <Input
            id="character-search"
            type="search"
            placeholder={t("character.name")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <Button variant="outline" onClick={() => setSearch("")}>
              {t("common.clear")}
            </Button>
          )}
        </div>
      </div>
      {isLoading ? (
        <Loading type="cards" label={t("character.loading")} />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-6">
          {!search && showCreateCharacter && (
            <CharacterCreationDialog className="w-full" storyId={storyId} onCreated={onCharacterCreated} />
          )}
          {filteredCharacters.length > 0 ? (
            filteredCharacters.map((character: Character, i) => (
              <div key={character.id} className="rise" style={{ "--i": Math.min(i, 12) } as React.CSSProperties}>
              <CharacterDetailDialog
                character={character}
                canEdit={showCreateCharacter}
                onUpdated={onCharacterUpdated}
                onDeleted={onCharacterDeleted}
              />
              </div>
            ))
          ) : (
            <EmptyPlaceholder
              className="col-span-full"
              title={search ? t("character.none.search") : t("character.none")}
              description={search ? t("story.none.search.body") : t("character.none.body")}
            />
          )}
        </div>
      )}
    </div>
  );
};
