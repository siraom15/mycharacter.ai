"use client";

import { useState } from "react";
import { PencilSquareIcon } from "@heroicons/react/24/outline";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Story } from "@/interface";
import { StoryForm } from "./story-form";

interface StoryEditDialogProps extends React.HTMLAttributes<HTMLDivElement> {
  story: Story;
  editCallback: (storyName: string, description: string, publicMode: boolean) => Promise<void> | void;
}

/** Edit a story's name, description and visibility. */
export function StoryEditDialog({ story, editCallback }: StoryEditDialogProps) {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setSession((s) => s + 1);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <PencilSquareIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
          Update
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Story</DialogTitle>
          <DialogDescription>Update your story information.</DialogDescription>
        </DialogHeader>
        <StoryForm
          key={session}
          initial={{ name: story.name, description: story.description, is_public: story.is_public }}
          submitLabel="Update Story"
          onSubmit={async (values) => {
            await editCallback(values.name, values.description, values.is_public);
            setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
