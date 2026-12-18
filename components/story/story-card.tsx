"use client";

import { useState } from "react";
import Link from "next/link";
import { BookmarkIcon, ChevronDoubleUpIcon, EyeIcon, ShareIcon } from "@heroicons/react/24/outline";

import { cn } from "@/lib/utils";
import { Story } from "@/interface";
import { apiFetch, useRefreshStoryLists } from "@/lib/api/client";
import { useToast } from "@/components/ui/use-toast";
import { CoverImage } from "../ui/cover-image";

interface StoryCardProps extends React.HTMLAttributes<HTMLDivElement> {
  story: Story;
  aspectRatio?: "portrait" | "square";
  width: number;
  height: number;
}

/** A story as a cover with its title, author and views, plus upvote, save and share. */
export function StoryCard({ story, aspectRatio = "portrait", width, height, className, ...props }: StoryCardProps) {
  const { toast } = useToast();
  const refreshLists = useRefreshStoryLists();
  const href = `/app/story/${story.id}`;
  const [likes, setLikes] = useState(story.likes);
  const [liked, setLiked] = useState(story.viewer?.liked ?? false);
  const [saved, setSaved] = useState(story.viewer?.saved ?? false);
  const [busy, setBusy] = useState<"like" | "save" | null>(null);
  // The creator can't upvote or save their own story (the story page hides those too).
  const canReact = !!story.viewer && !story.viewer.is_owner;

  const failed = (title: string, err: unknown) =>
    toast({ variant: "destructive", title, description: err instanceof Error ? err.message : "Please try again." });

  const toggleLike = async () => {
    setBusy("like");
    try {
      const res = await apiFetch<{ liked: boolean; likes: number }>(`/stories/${story.id}/like`, {
        method: liked ? "DELETE" : "PUT",
      });
      setLiked(res.liked);
      setLikes(res.likes);
    } catch (err) {
      failed("Couldn't update your upvote", err);
    } finally {
      setBusy(null);
    }
  };

  const toggleSave = async () => {
    setBusy("save");
    try {
      const res = await apiFetch<{ saved: boolean }>(`/stories/${story.id}/save`, { method: saved ? "DELETE" : "PUT" });
      setSaved(res.saved);
      refreshLists();
    } catch (err) {
      failed("Couldn't update your saved stories", err);
    } finally {
      setBusy(null);
    }
  };

  const share = async () => {
    const url = `${window.location.origin}${href}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: story.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied", description: story.is_public ? undefined : "This story is private, so only you can open it." });
    } catch (err) {
      // Closing the share sheet is not an error.
      if (err instanceof DOMException && err.name === "AbortError") return;
      failed("Couldn't share the story", err);
    }
  };

  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="rounded-card transition-[translate] duration-short ease-snap hover:-translate-y-0.5"
      >
        <CoverImage src={story.cover_url} alt="" width={width} height={height} aspectRatio={aspectRatio} />
      </Link>
      <div className="flex flex-col gap-1 px-1">
        <h3 className="text-lg leading-tight">
          <Link href={href} className="hover:underline">
            {story.name}
          </Link>
        </h3>
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          <span>{story.owner.username ?? "Unknown author"}</span>
          <span className="flex items-center gap-1 num" aria-label={`${story.views.toLocaleString()} views`}>
            <EyeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {story.views.toLocaleString()}
          </span>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {canReact && (
          <>
            <button
              type="button"
              className="btn btn--quiet btn--sm"
              aria-pressed={liked}
              aria-label={liked ? `Remove your upvote, ${likes} upvotes` : `Upvote, ${likes} upvotes`}
              onClick={toggleLike}
              disabled={busy === "like"}
            >
              <ChevronDoubleUpIcon key={liked ? "on" : "off"} className={cn("h-5 w-5 shrink-0", liked && "pop text-brand-deep")} aria-hidden="true" />
              <span className="num">{likes.toLocaleString()}</span>
            </button>
            <button
              type="button"
              className="btn btn--quiet btn--sm btn--icon"
              aria-pressed={saved}
              aria-label={saved ? "Remove from saved stories" : "Save story"}
              title={saved ? "Saved" : "Save"}
              onClick={toggleSave}
              disabled={busy === "save"}
            >
              <BookmarkIcon key={saved ? "on" : "off"} className={cn("h-5 w-5", saved && "pop fill-current")} aria-hidden="true" />
            </button>
          </>
        )}
        <button
          type="button"
          className="btn btn--quiet btn--sm btn--icon"
          aria-label={`Share ${story.name}`}
          title="Share"
          onClick={share}
        >
          <ShareIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
