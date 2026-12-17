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
import { PlusCircleIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { apiFetch, jsonBody } from "@/lib/api/client";
import type { GeneratedImage } from "@/interface";
import { StylePicker, UsageNote, useGenerationUsage } from "./style-picker";
import { ButtonLoading } from "../ui/button-loading";
import Image from "next/image";
import { useToast } from "../ui/use-toast";

export function GenerateCharacter() {
  const [prompt, setPrompt] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [resultImageUrl, setResultImageUrl] = useState<string>("");
  const [copyPrompt, setCopyPrompt] = useState("");
  const [style, setStyle] = useState<string | null>(null);
  const { data: usageData, mutate: mutateUsage } = useGenerationUsage();
  const { toast } = useToast();

  const generateCharacter = async () => {
    setIsLoading(true);
    try {
      const image = await apiFetch<GeneratedImage>("/characters/generate", {
        method: "POST",
        body: jsonBody({ prompt, ...(style ? { style } : {}) }),
      });
      setResultImageUrl(image.image_url);
      setCopyPrompt(prompt);
      setPrompt("");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Couldn't generate the character",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsLoading(false);
      mutateUsage();
    }
  };

  const handleGenerateCharacter = () => {
    if (!prompt) {
      toast({
        variant: "destructive",
        title: "Prompt is required",
        description: "Please input a prompt to generate a character.",
      });
      return;
    }
    generateCharacter();
  };

  return (
    <div className="flex h-[450px] shrink-0 items-center justify-center rounded-md border border-dashed">
      <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center">
        <PlusCircleIcon className="h-10 w-10 text-muted-foreground" />

        <h3 className="mt-4 text-lg font-semibold">Generate Character</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">
          Start by Generate it into a story.
        </p>
        <Dialog>
          <DialogTrigger asChild>
            <Button size="sm" className="relative">
              Generate Character
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Generate Character</DialogTitle>
              <DialogDescription>
                Write a prompt to generate a new character.
                <br />
                Example prompt: &quot;A character who is a detective and has a
                pet cat.&quot;
                {resultImageUrl && (
                  <Image
                    src={resultImageUrl}
                    alt="Generated Character"
                    className="w-96"
                    width={200}
                    height={200}
                  />
                )}
                {resultImageUrl && copyPrompt}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="character-description">Description</Label>
                <Input
                  id="character-description"
                  placeholder="Eg. A detective with a pet cat"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <StylePicker value={style} onChange={setStyle} disabled={isLoading} />
              <UsageNote usage={usageData?.data} />
            </div>
            <DialogFooter>
              <ButtonLoading
                onClick={handleGenerateCharacter}
                isLoading={isLoading}
                disabled={isLoading || usageData?.data.remaining === 0}
              >
                Generate Character
              </ButtonLoading>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
