"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Character } from "@/interface";
import { useState } from "react";
import { CharacterComposer } from "./character-composer";
import { useI18n } from "@/components/i18n/i18n-provider";

interface CharacterCreationDialogProp extends React.HTMLAttributes<HTMLDivElement> {
  storyId: string;
  /** Called with the new character after it is saved. */
  onCreated?: (character: Character) => void;
}

/** The "Add Character" tile on a story page; the composer opens in a dialog and saves to this story. */
export function CharacterCreationDialog({ storyId, onCreated, className, ...props }: CharacterCreationDialogProp) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  // A fresh composer each time the dialog opens.
  const [session, setSession] = useState(0);

  return (
    <div
      {...props}
      className={cn("grained flex min-h-[260px] flex-col items-start justify-end gap-3 rounded-card bg-brand p-6 text-brand-ink", className)}
    >
      <h3 className="text-2xl">{t("character.add")}</h3>
      <p className="mb-2">{t("character.add.body")}</p>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setSession((s) => s + 1);
        }}
      >
        <DialogTrigger asChild>
          <Button variant="outline">{t("character.add.open")}</Button>
        </DialogTrigger>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{t("character.add")}</DialogTitle>
            <DialogDescription>{t("character.add.dialog")}</DialogDescription>
          </DialogHeader>
          <CharacterComposer
            key={session}
            storyId={storyId}
            onSaved={(character) => {
              onCreated?.(character);
              setOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
