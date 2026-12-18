"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TrashIcon } from "@heroicons/react/24/outline";

import { Button } from "@/components/ui/button";
import { ButtonLoading } from "@/components/ui/button-loading";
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
import { apiFetch, useRefreshStoryLists } from "@/lib/api/client";

interface StoryDeleteDialogProps {
  storyId: string;
  storyName: string;
  characterCount: number;
}

/** Delete a story after a confirmation that names it and what goes with it. */
export function StoryDeleteDialog({ storyId, storyName, characterCount }: StoryDeleteDialogProps) {
  const router = useRouter();
  const { toast } = useToast();
  const refreshLists = useRefreshStoryLists();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setDeleting(true);
    try {
      await apiFetch(`/stories/${storyId}`, { method: "DELETE" });
      setOpen(false);
      refreshLists();
      toast({ title: `“${storyName}” was deleted` });
      router.push("/app/my-story");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Couldn't delete the story",
        description: error instanceof Error ? error.message : "Please try again.",
      });
      setDeleting(false);
    }
  };

  const characters =
    characterCount === 0 ? "" : characterCount === 1 ? " and its 1 character" : ` and its ${characterCount} characters`;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <TrashIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
          Delete
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{storyName}”?</DialogTitle>
          <DialogDescription>
            This deletes the story{characters} for everyone. It can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={deleting}>
            Keep the story
          </Button>
          <ButtonLoading variant="destructive" isLoading={deleting} onClick={remove}>
            Delete story
          </ButtonLoading>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
