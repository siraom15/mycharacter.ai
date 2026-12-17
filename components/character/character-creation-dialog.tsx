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
import { PlusCircledIcon } from "@radix-ui/react-icons";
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
      className={cn(
        className,
        "flex shrink-0 items-center justify-center rounded-md border border-dashed p-2",
      )}
    >
      <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center">
        <PlusCircledIcon className="w-12 h-12 text-gray-400" />

        <h3 className="mt-4 text-lg font-semibold">Add Character</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">
          Create a character to this story.
        </p>
        <Dialog open={open} onOpenChange={handleDialog}>
          <DialogTrigger asChild>
            <Button
              size="sm"
              className="relative bg-gradient-to-r hover:bg-gradient-to-tr from-teal-400 to-yellow-400"
            >
              Create Character
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Character</DialogTitle>
              <DialogDescription>
                Start creating your Character by adding a name and prompt.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                {generated ? (
                  <Image
                    className="rounded-lg mx-auto w-full"
                    src={generated.image_url}
                    alt={name ? `Generated portrait of ${name}` : "Generated character"}
                    width={300}
                    height={300}
                  />
                ) : (
                  <div
                    className={cn(
                      isLoading && "animate-pulse",
                      "rounded-lg mx-auto w-full h-[300px] bg-gray-100 flex items-center align-middle",
                    )}
                  ></div>
                )}
              </div>
              {/* <Separator /> */}
              <div className="grid gap-2">
                <Label htmlFor="story">Character Name</Label>
                <Input
                  id="story"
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
            <DialogFooter className="gap-2">
              <ButtonLoading
                className="bg-gradient-to-r hover:bg-gradient-to-tr from-teal-400 to-yellow-400"
                isLoading={isLoading}
                onClick={generateImage}
                disabled={isLoading || usage?.remaining === 0}
              >
                {isLoading
                  ? "Generating..."
                  : firstTime
                  ? "Generate Character"
                  : "Regenerate"}
              </ButtonLoading>
              {!firstTime && !isLoading && (
                <ButtonLoading
                  className="bg-gradient-to-r hover:bg-gradient-to-tr from-teal-400 to-yellow-400"
                  onClick={create}
                >
                  Save character
                </ButtonLoading>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
