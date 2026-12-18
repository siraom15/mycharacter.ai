"use client";

import { useState } from "react";
import Link from "next/link";
import { PencilSquareIcon } from "@heroicons/react/24/outline";

import { Button } from "@/components/ui/button";
import { ButtonLoading } from "@/components/ui/button-loading";
import { FadeImage } from "@/components/ui/fade-image";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import type { Character } from "@/interface";
import { apiFetch } from "@/lib/api/client";
import { useI18n } from "@/components/i18n/i18n-provider";
import { langOf } from "@/lib/i18n/config";
import { CharacterCard } from "./character-card";
import { CharacterComposer } from "./character-composer";
import { NoPicture } from "./no-picture";

interface CharacterDetailDialogProps {
  character: Character;
  /** The story's creator may edit and remove characters. */
  canEdit?: boolean;
  /** Called with the character after it is edited. */
  onUpdated?: (character: Character) => void;
  onDeleted?: (id: string) => void;
  /** In the gallery: the story the character belongs to, linked from the dialog. */
  story?: { id: string; name: string; owner: string | null };
}

/** A character card that opens to the full portrait, its description and how it was made. */
export function CharacterDetailDialog({ character, canEdit, onUpdated, onDeleted, story }: CharacterDetailDialogProps) {
  const { toast } = useToast();
  const { t, rich, date, errorText, styleLabel } = useI18n();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);

  const remove = async () => {
    setDeleting(true);
    try {
      await apiFetch(`/characters/${character.id}`, { method: "DELETE" });
      setOpen(false);
      onDeleted?.(character.id);
      toast({ title: t("character.remove.done", { name: character.name }) });
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("character.remove.failed", { name: character.name }),
        description: errorText(error),
      });
    } finally {
      setDeleting(false);
    }
  };

  const storyLink = story && (
    <Link href={`/app/story/${story.id}`} className="link" lang={langOf(story.name)}>
      {story.name}
    </Link>
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setConfirming(false);
          setEditing(false);
        }
      }}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className="h-full w-full rounded-card text-left transition-[translate] duration-short ease-snap hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-focus)]"
          aria-label={t("character.open", { name: character.name })}
        >
          <CharacterCard character={character} className="w-full" aspectRatio="square" width={300} height={300} />
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle lang={langOf(character.name)}>{character.name}</DialogTitle>
          <DialogDescription className="visually-hidden">{t("character.detail")}</DialogDescription>
        </DialogHeader>
        {editing ? (
          <CharacterComposer
            storyId={character.story_id}
            character={character}
            onCancel={() => setEditing(false)}
            onSaved={(updated) => {
              onUpdated?.(updated);
              setEditing(false);
              toast({ title: t("character.edit.done", { name: updated.name }) });
            }}
          />
        ) : (
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {character.cover_url ? (
            <div className="paper-2 relative aspect-square w-full overflow-hidden rounded-stock">
              <FadeImage src={character.cover_url} alt={character.name} fill sizes="(min-width: 40rem) 320px, 90vw" className="object-cover" />
            </div>
          ) : (
            <div className="flex flex-col items-start gap-3">
              <NoPicture name={character.name} />
              <p className="text-sm text-ink-soft">{t("character.noPicture")}</p>
            </div>
          )}
          <dl className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-ink-soft">{t("character.description")}</dt>
              <dd className="whitespace-pre-line" lang={langOf(character.prompt)}>{character.prompt || t("character.description.none")}</dd>
            </div>
            {character.style && (
              <div className="flex flex-col gap-1">
                <dt className="text-sm text-ink-soft">{t("character.style")}</dt>
                <dd>
                  <Badge variant="secondary">{styleLabel(character.style)}</Badge>
                </dd>
              </div>
            )}
            {character.note && (
              <div className="flex flex-col gap-1">
                <dt className="text-sm text-ink-soft">{t("character.note")}</dt>
                <dd className="whitespace-pre-line break-words" lang={langOf(character.note)}>{character.note}</dd>
              </div>
            )}
            {story && (
              <div className="flex flex-col gap-1">
                <dt className="text-sm text-ink-soft">{t("character.story")}</dt>
                <dd>
                  {story.owner ? rich("character.storyBy", { story: storyLink, owner: story.owner }) : storyLink}
                </dd>
              </div>
            )}
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-ink-soft">{t("character.added")}</dt>
              <dd className="num">{date(character.created_at)}</dd>
            </div>
          </dl>
        </div>
        )}
        {canEdit && !editing && (
          <DialogFooter className="items-start sm:items-center sm:justify-between">
            {confirming ? (
              <>
                <p className="text-ink-2" role="alert">
                  {t("character.remove.confirm", { name: character.name })}
                </p>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setConfirming(false)} disabled={deleting}>
                    {t("character.remove.keep", { name: character.name })}
                  </Button>
                  <ButtonLoading variant="destructive" isLoading={deleting} onClick={remove}>
                    {t("character.remove.submit", { name: character.name })}
                  </ButtonLoading>
                </div>
              </>
            ) : (
              <>
                <Button onClick={() => setEditing(true)}>
                  <PencilSquareIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {t(character.cover_url ? "character.edit" : "character.edit.addPicture")}
                </Button>
                <Button variant="outline" onClick={() => setConfirming(true)}>
                  {t("character.remove")}
                </Button>
              </>
            )}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
