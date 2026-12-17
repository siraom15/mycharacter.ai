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
import { useState } from "react";
import { ButtonLoading } from "../ui/button-loading";
import { apiFetch, jsonBody } from "@/lib/api/client";
import type { StoryDetail } from "@/interface";
import { useToast } from "../ui/use-toast";
import { useRouter } from "next/navigation";
import { Switch } from "../ui/switch";

interface StoryCreationDialogProp
  extends React.HTMLAttributes<HTMLDivElement> {}

export function StoryCreationDialog({
  className,
  ...props
}: StoryCreationDialogProp) {
  const [storyName, setStoryName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [publicMode, setPublicMode] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const { toast } = useToast();
  const router = useRouter();

  const create = async () => {
    try {
      setIsLoading(true);
      if (!storyName || !description) {
        toast({
          title: "Fail to Create Story",
          description: "Please fill all fields.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }
      const story = await apiFetch<StoryDetail>("/stories", {
        method: "POST",
        body: jsonBody({ name: storyName, description, is_public: publicMode }),
      });
      toast({ title: "Story created", description: "Now add some characters to it." });
      setOpen(false);
      setStoryName("");
      setDescription("");
      setPublicMode(false);
      router.push(`/app/story/${story.id}`);
    } catch (e) {
      toast({
        title: "Couldn't create the story",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div
      {...props}
      className={cn("paper-2 flex min-h-[240px] flex-col items-start justify-end gap-3 rounded-card p-6", className)}
    >
      <h3 className="text-xl">Add More Story</h3>
      <p className="text-ink-2">Create a story in this website.</p>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="sm">Create Story</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Story</DialogTitle>
            <DialogDescription>Start creating your story by adding a story name.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="story">Story Name</Label>
              <Input
                id="story"
                name="name"
                value={storyName}
                onChange={(e) => setStoryName(e.target.value)}
                placeholder="Eg. Harry Potter, Lord of the rings, ..."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Eg. A story about wizard written by J.K. Rowling."
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch id="public" checked={publicMode} onCheckedChange={setPublicMode} />
              <Label htmlFor="public">Public Mode</Label>
            </div>
            <p className="text-sm text-ink-soft">* If Public Mode is on, Everyone can see your story.</p>
          </div>
          <DialogFooter>
            <ButtonLoading isLoading={isLoading} onClick={create}>
              Create Story
            </ButtonLoading>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
