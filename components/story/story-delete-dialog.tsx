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
import { useI18n } from "@/components/i18n/i18n-provider";

interface StoryDeleteDialogProps {
  storyId: string;
  storyName: string;
  characterCount: number;
}

/** Delete a story after a confirmation that names it and what goes with it. */
export function StoryDeleteDialog({ storyId, storyName, characterCount }: StoryDeleteDialogProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { t, errorText } = useI18n();
  const refreshLists = useRefreshStoryLists();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    setDeleting(true);
    try {
      await apiFetch(`/stories/${storyId}`, { method: "DELETE" });
      setOpen(false);
      refreshLists();
      toast({ title: t("story.delete.done", { name: storyName }) });
      router.push("/app/my-story");
    } catch (error) {
      toast({
        variant: "destructive",
        title: t("story.delete.failed"),
        description: errorText(error),
      });
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <TrashIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
          {t("story.delete")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("story.delete.title", { name: storyName })}</DialogTitle>
          <DialogDescription>
            {characterCount === 0 ? t("story.delete.body") : t("story.delete.bodyWith", { n: characterCount })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={deleting}>
            {t("story.delete.keep")}
          </Button>
          <ButtonLoading variant="destructive" isLoading={deleting} onClick={remove}>
            {t("story.delete.submit")}
          </ButtonLoading>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
