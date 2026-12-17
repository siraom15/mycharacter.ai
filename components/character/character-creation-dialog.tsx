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

interface CharacterCreationDialogProp extends React.HTMLAttributes<HTMLDivElement> {
  storyId: string;
  /** Called with the new character after it is saved. */
  onCreated?: (character: Character) => void;
}

/** The "Add Character" tile on a story page; the composer opens in a dialog and saves to this story. */
export function CharacterCreationDialog({ storyId, onCreated, className, ...props }: CharacterCreationDialogProp) {
  const [open, setOpen] = useState(false);
  // A fresh composer each time the dialog opens.
  const [session, setSession] = useState(0);

  return (
    <div
      {...props}
      className={cn("paper-2 flex min-h-[240px] flex-col items-start justify-end gap-3 rounded-card p-6", className)}
    >
      <h3 className="text-xl">Add Character</h3>
      <p className="text-ink-2">Create a character to this story.</p>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setSession((s) => s + 1);
        }}
      >
        <DialogTrigger asChild>
          <Button size="sm">Create Character</Button>
        </DialogTrigger>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add Character</DialogTitle>
            <DialogDescription>Describe your character, pick a style, then generate and save.</DialogDescription>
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
