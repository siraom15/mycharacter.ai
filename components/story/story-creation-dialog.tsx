"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import { apiFetch, jsonBody, useRefreshStoryLists } from "@/lib/api/client";
import type { StoryDetail } from "@/interface";
import { StoryForm } from "./story-form";

interface StoryCreationDialogProp extends React.HTMLAttributes<HTMLDivElement> {}

/** The "Add More Story" tile; creating a story opens it so you can add characters. */
export function StoryCreationDialog({ className, ...props }: StoryCreationDialogProp) {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  const { toast } = useToast();
  const router = useRouter();
  const refreshLists = useRefreshStoryLists();

  return (
    <div
      {...props}
      className={cn("paper-2 flex min-h-[240px] flex-col items-start justify-end gap-3 rounded-card p-6", className)}
    >
      <h3 className="text-xl">Add More Story</h3>
      <p className="text-ink-2">Create a story in this website.</p>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setSession((s) => s + 1);
        }}
      >
        <DialogTrigger asChild>
          <Button size="sm">Create Story</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Story</DialogTitle>
            <DialogDescription>Start creating your story by adding a story name.</DialogDescription>
          </DialogHeader>
          <StoryForm
            key={session}
            submitLabel="Create Story"
            onSubmit={async (values) => {
              try {
                const story = await apiFetch<StoryDetail>("/stories", { method: "POST", body: jsonBody(values) });
                setOpen(false);
                refreshLists();
                router.push(`/app/story/${story.id}`);
              } catch (e) {
                toast({
                  title: "Couldn't create the story",
                  description: e instanceof Error ? e.message : "Please try again.",
                  variant: "destructive",
                });
              }
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
