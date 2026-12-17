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
    <div className="paper-2 flex min-h-[320px] flex-col items-start justify-end gap-3 rounded-card p-10">
      <h3 className="text-2xl">Generate Character</h3>
      <p className="text-ink-2">Start by Generate it into a story.</p>
      <Dialog>
        <DialogTrigger asChild>
          <Button>Generate Character</Button>
        </DialogTrigger>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Generate Character</DialogTitle>
            <DialogDescription>
              Write a prompt to generate a new character. Example prompt: &quot;A character who is a detective and has a
              pet cat.&quot;
            </DialogDescription>
          </DialogHeader>
          {resultImageUrl && (
            <figure className="flex flex-col gap-3">
              <Image
                src={resultImageUrl}
                alt="Generated Character"
                className="aspect-square w-full rounded-stock object-cover"
                width={512}
                height={512}
              />
              <figcaption className="text-sm text-ink-soft">{copyPrompt}</figcaption>
            </figure>
          )}
          <div className="grid gap-5">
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
  );
}
