"use client";

import { useState } from "react";
import Link from "next/link";
import { BookmarkIcon, ChevronDoubleUpIcon, EyeIcon, ShareIcon } from "@heroicons/react/24/outline";

import { cn } from "@/lib/utils";
import { Story } from "@/interface";
import { apiFetch, useRefreshStoryLists } from "@/lib/api/client";
import { useToast } from "@/components/ui/use-toast";
import { CoverImage } from "../ui/cover-image";
import { useI18n } from "@/components/i18n/i18n-provider";
import { langOf } from "@/lib/i18n/config";

interface StoryCardProps extends React.HTMLAttributes<HTMLDivElement> {
  story: Story;
  aspectRatio?: "portrait" | "square";
  width: number;
  height: number;
}

/** A story as a cover with its title, author and views, plus upvote, save and share. */
export function StoryCard({ story, aspectRatio = "portrait", width, height, className, ...props }: StoryCardProps) {
  const { toast } = useToast();
  const { t, number, errorText } = useI18n();
  const refreshLists = useRefreshStoryLists();
  const href = `/app/story/${story.id}`;
  const [likes, setLikes] = useState(story.likes);
  const [liked, setLiked] = useState(story.viewer?.liked ?? false);
  const [saved, setSaved] = useState(story.viewer?.saved ?? false);
  const [busy, setBusy] = useState<"like" | "save" | null>(null);
  // The creator can't upvote or save their own story (the story page hides those too).
  const canReact = !!story.viewer && !story.viewer.is_owner;

  const failed = (title: string, err: unknown) =>
    toast({ variant: "destructive", title, description: errorText(err) });

  const toggleLike = async () => {
    setBusy("like");
    try {
      const res = await apiFetch<{ liked: boolean; likes: number }>(`/stories/${story.id}/like`, {
        method: liked ? "DELETE" : "PUT",
      });
      setLiked(res.liked);
      setLikes(res.likes);
    } catch (err) {
      failed(t("story.upvote.failed"), err);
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
      failed(t("story.save.failed"), err);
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
      toast({ title: t("story.share.copied"), description: story.is_public ? undefined : t("story.share.private") });
    } catch (err) {
      // Closing the share sheet is not an error.
      if (err instanceof DOMException && err.name === "AbortError") return;
      failed(t("story.share.failed"), err);
    }
  };

  return (
    <div className={cn("card flex flex-col gap-3 p-3", className)} {...props}>
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="rounded-stock transition-[translate] duration-short ease-snap hover:-translate-y-0.5"
      >
        <CoverImage src={story.cover_url} alt="" width={width} height={height} aspectRatio={aspectRatio} />
      </Link>
      <div className="flex flex-col gap-1 px-1">
        <h3 className="text-xl leading-tight" lang={langOf(story.name)}>
          <Link href={href} className="hover:underline">
            {story.name}
          </Link>
        </h3>
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          <span>{story.owner.username ?? t("common.unknownAuthor")}</span>
          <span className="flex items-center gap-1 num" aria-label={t("story.views", { n: story.views })}>
            <EyeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {number(story.views)}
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
              aria-label={t(liked ? "story.upvote.remove" : "story.upvote.add", { count: likes })}
              onClick={toggleLike}
              disabled={busy === "like"}
            >
              <ChevronDoubleUpIcon key={liked ? "on" : "off"} className={cn("h-5 w-5 shrink-0", liked && "pop text-mint-deep")} aria-hidden="true" />
              <span className="num">{number(likes)}</span>
            </button>
            <button
              type="button"
              className="btn btn--quiet btn--sm btn--icon"
              aria-pressed={saved}
              aria-label={saved ? t("story.save.remove") : t("story.save.add")}
              title={saved ? t("story.saved") : t("story.save")}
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
          aria-label={t("story.share.label", { name: story.name })}
          title={t("story.share")}
          onClick={share}
        >
          <ShareIcon className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
