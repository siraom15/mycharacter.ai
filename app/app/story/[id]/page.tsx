"use client";

import { CharacterList } from "@/components/character/character-list";
import { StoryEditDialog } from "@/components/story/story-edit-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CoverImage } from "@/components/ui/cover-image";
import { Loading } from "@/components/ui/loading";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import type { Character, StoryDetail } from "@/interface";
import { apiFetch, jsonBody, useApi } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { ChevronDoubleDownIcon, ChevronDoubleUpIcon, EyeIcon } from "@heroicons/react/24/outline";
import { BookmarkFilledIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import CountUp from "react-countup";

export default function StoryPage({ params }: { params: { id: string } }) {
  const storyId = params.id;
  const { toast } = useToast();
  const { data, error, isLoading, mutate } = useApi<StoryDetail>(`/stories/${storyId}`);
  const story = data?.data;
  const [busy, setBusy] = useState<"like" | "save" | null>(null);

  // Count one view per visit. The ref stops React's dev-mode double effect from counting twice.
  const counted = useRef(false);
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    apiFetch<{ views: number }>(`/stories/${storyId}/view`, { method: "POST" })
      .then(({ views }) => mutate((cur) => (cur ? { ...cur, data: { ...cur.data, views } } : cur), false))
      .catch(() => {});
  }, [storyId, mutate]);

  const update = (patch: Partial<StoryDetail>) =>
    mutate((cur) => (cur ? { ...cur, data: { ...cur.data, ...patch } } : cur), false);

  const showError = (title: string, err: unknown) =>
    toast({
      variant: "destructive",
      title,
      description: err instanceof Error ? err.message : "Please try again.",
    });

  const toggleLike = async () => {
    if (!story) return;
    setBusy("like");
    try {
      const res = await apiFetch<{ liked: boolean; likes: number }>(`/stories/${storyId}/like`, {
        method: story.viewer.liked ? "DELETE" : "PUT",
      });
      update({ likes: res.likes, viewer: { ...story.viewer, liked: res.liked } });
    } catch (err) {
      showError("Couldn't update your upvote", err);
    } finally {
      setBusy(null);
    }
  };

  const toggleSave = async () => {
    if (!story) return;
    setBusy("save");
    try {
      const res = await apiFetch<{ saved: boolean }>(`/stories/${storyId}/save`, {
        method: story.viewer.saved ? "DELETE" : "PUT",
      });
      update({ viewer: { ...story.viewer, saved: res.saved } });
      toast({ title: res.saved ? "Saved" : "Removed from saved stories" });
    } catch (err) {
      showError("Couldn't update your saved stories", err);
    } finally {
      setBusy(null);
    }
  };

  const editStory = async (name: string, description: string, is_public: boolean) => {
    try {
      const updated = await apiFetch<StoryDetail>(`/stories/${storyId}`, {
        method: "PATCH",
        body: jsonBody({ name, description, is_public }),
      });
      mutate({ data: updated }, false);
      toast({ title: "Story updated" });
    } catch (err) {
      showError("Couldn't update the story", err);
    }
  };

  const uploadCover = async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    try {
      const { cover_url } = await apiFetch<{ cover_url: string | null }>(`/stories/${storyId}/cover`, {
        method: "POST",
        body: form,
      });
      update({ cover_url });
      toast({ title: "Cover updated" });
    } catch (err) {
      showError("Couldn't update the cover", err);
    }
  };

  const addCharacter = (character: Character) => {
    if (story) update({ characters: [...story.characters, character] });
  };

  if (isLoading) return <Loading />;

  if (error || !story) {
    return (
      <div className="p-6 space-y-3">
        <h2 className="text-xl font-semibold">
          {error?.status === 404 ? "This story isn't available" : "Couldn't load this story"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {error?.status === 404
            ? "It may have been deleted or made private."
            : error?.message ?? "Please try again."}
        </p>
        <div className="flex gap-2">
          {error?.status !== 404 && (
            <Button size="sm" variant="outline" onClick={() => mutate()}>
              Try again
            </Button>
          )}
          <Button size="sm" asChild>
            <Link href="/app/all-story">Browse stories</Link>
          </Button>
        </div>
      </div>
    );
  }

  const canEdit = story.viewer.is_owner;

  return (
    <div>
      <div className="flex gap-3 justify-between p-5 items-center">
        <div className="space-y-1">
          <h2 className="text-6xl font-bold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-400 text-transparent bg-clip-text">
            {story.name}
          </h2>
          <p className="text-sm">{story.description}</p>
          <div>
            Story Creator: <span>{story.owner.username ?? "Unknown author"}</span>
            {canEdit && <Badge className="bg-gradient-to-r from-emerald-400 to-cyan-400 ml-2">You</Badge>}
          </div>
          <div>
            Status:{" "}
            <Badge className="bg-gradient-to-r from-emerald-400 to-cyan-400">
              {story.is_public ? "Public" : "Private"}
            </Badge>
          </div>
          <p className="flex gap-2 items-center">
            <ChevronDoubleUpIcon className="h-5 w-5 text-emerald-400" />
            Upvotes: <CountUp end={story.likes} preserveValue />
          </p>
          <p className="flex gap-2 items-center">
            <EyeIcon className="h-5 w-5 text-emerald-400" />
            Views: <CountUp end={story.views} preserveValue />
          </p>
          <div className="flex gap-2">
            {canEdit ? (
              <StoryEditDialog story={story} editCallback={editStory} />
            ) : (
              <>
                <Button
                  className={cn(
                    "bg-gradient-to-r hover:bg-gradient-to-tr",
                    story.viewer.liked ? "from-emerald-400 to-cyan-400" : "from-slate-300 to-slate-500",
                  )}
                  onClick={toggleLike}
                  disabled={busy === "like"}
                  aria-pressed={story.viewer.liked}
                >
                  <ChevronDoubleUpIcon className="h-5 w-5" />
                  {story.viewer.liked ? "Upvoted" : "Upvote"}
                </Button>
                <Button
                  className={cn(
                    "bg-gradient-to-r hover:bg-gradient-to-tr",
                    story.viewer.saved ? "from-emerald-400 to-cyan-400" : "from-slate-300 to-slate-500",
                  )}
                  onClick={toggleSave}
                  disabled={busy === "save"}
                  aria-pressed={story.viewer.saved}
                >
                  <BookmarkFilledIcon className="h-5 w-5" />
                  {story.viewer.saved ? "Saved" : "Save"}
                </Button>
              </>
            )}
          </div>
        </div>
        <div className="w-1/3">
          <CoverImage
            src={story.cover_url}
            alt={story.name}
            width={150}
            height={150}
            aspectRatio="square"
            onUpload={canEdit ? uploadCover : undefined}
          />
        </div>
      </div>
      <div className="w-full">
        <ChevronDoubleDownIcon className="h-5 w-5 mx-auto text-gray-500 animate-bounce" />
      </div>
      <Separator className="my-4" />
      <div className="p-5">
        <CharacterList
          storyId={storyId}
          characters={story.characters}
          isLoading={false}
          showCreateCharacter={canEdit}
          onCharacterCreated={addCharacter}
        />
      </div>
    </div>
  );
}
