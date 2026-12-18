"use client";

import { CharacterList } from "@/components/character/character-list";
import { StoryEditDialog } from "@/components/story/story-edit-dialog";
import { StoryDeleteDialog } from "@/components/story/story-delete-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CoverImage } from "@/components/ui/cover-image";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/use-toast";
import type { Character, StoryDetail } from "@/interface";
import { apiFetch, jsonBody, useApi, useRefreshStoryLists } from "@/lib/api/client";
import { Garden } from "@/components/paper/garden";
import { useSession } from "@/components/auth/session-context";
import { useI18n } from "@/components/i18n/i18n-provider";
import { langOf } from "@/lib/i18n/config";
import { ChevronDoubleUpIcon } from "@heroicons/react/24/outline";
import { BookmarkFilledIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import CountUp from "react-countup";

export default function StoryPage({ params }: { params: { id: string } }) {
  const storyId = params.id;
  const { toast } = useToast();
  const { t, errorText } = useI18n();
  const { signedIn } = useSession();
  const signInHref = `/auth/login?next=${encodeURIComponent(`/app/story/${storyId}`)}`;
  const refreshLists = useRefreshStoryLists();
  const { data, error, isLoading, mutate } = useApi<StoryDetail>(`/stories/${storyId}`);
  const story = data?.data;
  const [busy, setBusy] = useState<"like" | "save" | null>(null);

  // Count one view per visit, only once the story has loaded. Calling mutate() while the
  // first fetch is still in flight makes SWR discard that fetch's result (it treats it as
  // stale), which left the page with no data and no error on first load.
  // The ref stops React's dev-mode double effect from counting twice.
  const counted = useRef(false);
  const loaded = !!story;
  useEffect(() => {
    if (!loaded || counted.current) return;
    counted.current = true;
    apiFetch<{ views: number }>(`/stories/${storyId}/view`, { method: "POST" })
      .then(({ views }) => mutate((cur) => (cur ? { ...cur, data: { ...cur.data, views } } : cur), false))
      .catch(() => {});
  }, [loaded, storyId, mutate]);

  const update = (patch: Partial<StoryDetail>) =>
    mutate((cur) => (cur ? { ...cur, data: { ...cur.data, ...patch } } : cur), false);

  const showError = (title: string, err: unknown) =>
    toast({
      variant: "destructive",
      title,
      description: errorText(err),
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
      showError(t("story.upvote.failed"), err);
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
      refreshLists();
      toast({ title: res.saved ? t("story.saved") : t("story.save.removed") });
    } catch (err) {
      showError(t("story.save.failed"), err);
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
      refreshLists();
      toast({ title: t("story.edit.done") });
    } catch (err) {
      showError(t("story.edit.failed"), err);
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
      toast({ title: t("story.cover.done") });
    } catch (err) {
      showError(t("story.cover.failed"), err);
    }
  };

  const addCharacter = (character: Character) => {
    if (story) update({ characters: [...story.characters, character] });
  };

  const updateCharacter = (character: Character) => {
    if (story) update({ characters: story.characters.map((c) => (c.id === character.id ? character : c)) });
  };

  const removeCharacter = (id: string) => {
    if (story) update({ characters: story.characters.filter((c) => c.id !== id) });
  };

  // No data and no error yet is still loading, never an error.
  if (isLoading || (!data && !error)) return <Loading type="story" label={t("story.loadingOne")} />;

  // A malformed link (rejected as invalid) is, to the reader, a story that isn't there.
  const notFound = error?.status === 404 || error?.code === "validation_error";

  if (error || !story) {
    return (
      <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-4 px-[var(--gutter)] py-10" role="alert">
        <h1 className="text-3xl">
          {notFound ? t("story.missing") : t("story.loadFailed")}
        </h1>
        <p className="text-ink-2">
          {notFound
            ? signedIn
              ? t("story.missing.body")
              : t("story.missing.signIn")
            : errorText(error)}
        </p>
        <div className="flex flex-wrap gap-3">
          {notFound && !signedIn && (
            <Button asChild>
              <Link href={signInHref}>{t("common.signIn")}</Link>
            </Button>
          )}
          {!notFound && (
            <Button variant="outline" onClick={() => mutate()}>
              {t("common.tryAgain")}
            </Button>
          )}
          <Button asChild variant={notFound && !signedIn ? "outline" : "default"}>
            <Link href="/app/all-story">{t("story.browse")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const canEdit = story.viewer.is_owner;

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-14 px-[var(--gutter)] py-10">
      <header className="grained relative isolate grid items-center gap-10 overflow-hidden rounded-[32px] bg-sugar p-6 pb-32 sm:p-10 sm:pb-32 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Garden variant="low" seed={story.name.length + 3} className="-z-10 h-[76px]" />
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="text-display-s" lang={langOf(story.name)}>{story.name}</h1>
            {story.description && <p className="text-lead max-w-[56ch] text-ink-2" lang={langOf(story.description)}>{story.description}</p>}
          </div>
          <dl className="grid max-w-md grid-cols-2 gap-x-8 gap-y-5 border-t border-[color-mix(in_oklab,var(--color-ink)_25%,transparent)] pt-6">
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-ink-2">{t("story.creator")}</dt>
              <dd className="flex items-center gap-2 font-semibold">
                {story.owner.username ?? t("common.unknownAuthor")}
                {canEdit && <Badge>{t("story.you")}</Badge>}
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-ink-2">{t("story.status")}</dt>
              <dd>
                <Badge variant={story.is_public ? "mint" : "outline"}>{story.is_public ? t("story.status.public") : t("story.status.private")}</Badge>
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-ink-2">{t("story.upvotes")}</dt>
              <dd className="text-2xl font-semibold num">
                <CountUp end={story.likes} preserveValue />
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-sm text-ink-2">{t("story.viewsLabel")}</dt>
              <dd className="text-2xl font-semibold num">
                <CountUp end={story.views} preserveValue />
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-3">
            {!signedIn ? (
              <Button asChild variant="outline">
                <Link href={signInHref}>
                  <ChevronDoubleUpIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {t("story.signInToReact")}
                </Link>
              </Button>
            ) : canEdit ? (
              <>
                <StoryEditDialog story={story} editCallback={editStory} />
                <StoryDeleteDialog storyId={story.id} storyName={story.name} characterCount={story.characters.length} />
              </>
            ) : (
              <>
                <Button
                  variant={story.viewer.liked ? "ink" : "outline"}
                  onClick={toggleLike}
                  disabled={busy === "like"}
                  aria-pressed={story.viewer.liked}
                >
                  <ChevronDoubleUpIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {story.viewer.liked ? t("story.upvoted") : t("story.upvote")}
                </Button>
                <Button
                  variant={story.viewer.saved ? "ink" : "outline"}
                  onClick={toggleSave}
                  disabled={busy === "save"}
                  aria-pressed={story.viewer.saved}
                >
                  <BookmarkFilledIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {story.viewer.saved ? t("story.saved") : t("story.save")}
                </Button>
              </>
            )}
          </div>
        </div>
        <div className="sheet w-full max-w-[420px] rotate-1 lg:justify-self-end">
          <div className="curl paper-stock rounded-card p-4">
            <CoverImage
              src={story.cover_url}
              alt={story.name}
              width={480}
              height={480}
              aspectRatio="square"
              onUpload={canEdit ? uploadCover : undefined}
              className="w-full"
            />
            {!canEdit && <div className="h-10" />}
          </div>
        </div>
      </header>
      <section aria-label={t("character.label")}>
        <CharacterList
          storyId={storyId}
          characters={story.characters}
          isLoading={false}
          showCreateCharacter={canEdit}
          onCharacterCreated={addCharacter}
          onCharacterUpdated={updateCharacter}
          onCharacterDeleted={removeCharacter}
        />
      </section>
    </div>
  );
}
