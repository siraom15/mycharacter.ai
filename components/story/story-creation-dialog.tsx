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
import { useI18n } from "@/components/i18n/i18n-provider";

interface StoryCreationDialogProp extends React.HTMLAttributes<HTMLDivElement> {}

/** The "Add More Story" tile; creating a story opens it so you can add characters. */
export function StoryCreationDialog({ className, ...props }: StoryCreationDialogProp) {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  const { toast } = useToast();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const refreshLists = useRefreshStoryLists();

  return (
    <div
      {...props}
      className={cn("grained flex min-h-[260px] flex-col items-start justify-end gap-3 rounded-card bg-brand p-6 text-brand-ink", className)}
    >
      <h3 className="text-2xl">{t("story.add")}</h3>
      <p className="mb-2">{t("story.add.body")}</p>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setSession((s) => s + 1);
        }}
      >
        <DialogTrigger asChild>
          <Button variant="outline">{t("story.create")}</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("story.create.title")}</DialogTitle>
            <DialogDescription>{t("story.create.body")}</DialogDescription>
          </DialogHeader>
          <StoryForm
            key={session}
            submitLabel={t("story.create")}
            onSubmit={async (values) => {
              try {
                const story = await apiFetch<StoryDetail>("/stories", { method: "POST", body: jsonBody(values) });
                setOpen(false);
                refreshLists();
                router.push(`/app/story/${story.id}`);
              } catch (e) {
                toast({
                  title: t("story.create.failed"),
                  description: errorText(e),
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
