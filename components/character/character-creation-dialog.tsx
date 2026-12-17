"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { apiFetch, jsonBody } from "@/lib/api/client";
import type { Character, GeneratedImage } from "@/interface";
import { useState } from "react";
import { ButtonLoading } from "../ui/button-loading";
import { useToast } from "../ui/use-toast";
import Image from "next/image";
import { StylePicker, UsageNote, useGenerationUsage } from "./style-picker";

interface CharacterCreationDialogProp
  extends React.HTMLAttributes<HTMLDivElement> {
  storyId: string;
  /** Called with the new character after it is saved. */
  onCreated?: (character: Character) => void;
}

export function CharacterCreationDialog({
  storyId,
  onCreated,
  className,
  ...props
}: CharacterCreationDialogProp) {
  const [name, setName] = useState<string>("");
  const [prompt, setPrompt] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const [disable, setDisable] = useState<boolean>(false);
  const [firstTime, setFirstTime] = useState<boolean>(true);
  const [generated, setGenerated] = useState<GeneratedImage | null>(null);
  const [style, setStyle] = useState<string | null>(null);
  const { data: usageData, mutate: mutateUsage } = useGenerationUsage();
  const usage = usageData?.data;

  const { toast } = useToast();

  const handleDialog = (state: boolean) => {
    resetState();
    setOpen(state);
  };

  const resetState = () => {
    setName("");
    setPrompt("");
    setIsLoading(false);
    setOpen(false);
    setDisable(false);
    setFirstTime(true);
    setGenerated(null);
    setStyle(null);
  };

  const generateImage = async () => {
    if (!name.trim() || !prompt.trim()) {
      toast({
        title: "Add a name and a description",
        description: "Both are needed to draw your character.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const image = await apiFetch<GeneratedImage>("/characters/generate", {
        method: "POST",
        body: jsonBody({ prompt, ...(style ? { style } : {}) }),
      });
      setGenerated(image);
      setFirstTime(false);
      mutateUsage();
    } catch (error) {
      toast({
        title: "Couldn't generate the character",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
      mutateUsage();
    } finally {
      setIsLoading(false);
    }
  };

  const create = async () => {
    if (!generated) return;
    setIsLoading(true);
    try {
      const character = await apiFetch<Character>(`/stories/${storyId}/characters`, {
        method: "POST",
        body: jsonBody({ name, prompt, generation_id: generated.generation_id }),
      });
      toast({ title: "Character added", description: `${character.name} is now part of this story.` });
      onCreated?.(character);
      resetState();
    } catch (error) {
      toast({
        title: "Couldn't save the character",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };
  return (
    <div
      {...props}
      className={cn("paper-2 flex min-h-[240px] flex-col items-start justify-end gap-3 rounded-card p-6", className)}
    >
      <h3 className="text-xl">Add Character</h3>
      <p className="text-ink-2">Create a character to this story.</p>
      <Dialog open={open} onOpenChange={handleDialog}>
        <DialogTrigger asChild>
          <Button size="sm">Create Character</Button>
        </DialogTrigger>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add Character</DialogTitle>
            <DialogDescription>Start creating your Character by adding a name and prompt.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-5">
            <div
              className="paper-2 relative aspect-square w-full overflow-hidden rounded-stock"
              aria-live="polite"
              aria-busy={isLoading || undefined}
            >
              {generated ? (
                <Image
                  className="h-full w-full object-cover"
                  src={generated.image_url}
                  alt={name ? `Generated portrait of ${name}` : "Generated character"}
                  width={512}
                  height={512}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-6 text-center text-ink-soft">
                  {isLoading ? (
                    <span className="motion-safe:animate-pulse">Drawing your character…</span>
                  ) : (
                    <span>Your character appears here.</span>
                  )}
                </div>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="character-name">Character Name</Label>
              <Input
                id="character-name"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Eg. Harry Potter"
                disabled={disable}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="prompt">Description</Label>
              <Input
                id="prompt"
                name="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Eg. A young wizard with round glasses and a lightning scar"
                disabled={disable}
              />
            </div>
            <StylePicker value={style} onChange={setStyle} disabled={isLoading} />
            <UsageNote usage={usage} />
          </div>
          <DialogFooter>
            <ButtonLoading
              variant={firstTime ? "default" : "outline"}
              isLoading={isLoading}
              onClick={generateImage}
              disabled={isLoading || usage?.remaining === 0}
            >
              {isLoading ? "Generating…" : firstTime ? "Generate Character" : "Regenerate"}
            </ButtonLoading>
            {!firstTime && !isLoading && <ButtonLoading onClick={create}>Save character</ButtonLoading>}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
