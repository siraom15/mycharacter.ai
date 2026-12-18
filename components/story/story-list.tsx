"use client";

import { Story } from "@/interface";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useState } from "react";
import { Loading } from "../ui/loading";
import { Skeleton } from "../ui/skeleton";
import { StoryCreationDialog } from "./story-creation-dialog";
import { StoryCard } from "./story-card";
import { EmptyPlaceholder } from "../ui/empty-placeholder";
import { useI18n } from "@/components/i18n/i18n-provider";

interface StoryListProps {
  stories: Story[];
  isLoading: boolean;
  showCreateStory?: boolean;
}

export const StoryList = ({ stories, isLoading, showCreateStory = true }: StoryListProps) => {
  const { t } = useI18n();
  const [search, setSearch] = useState<string>("");
  // Filter stories by search
  const filteredStories = stories.filter((story) => story.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {isLoading ? (
          <Skeleton className="h-9 w-36" aria-hidden="true" />
        ) : (
          <h2 className="text-2xl num">{t("story.count", { n: filteredStories.length })}</h2>
        )}
        <div className="flex w-full max-w-sm items-center gap-2">
          <label htmlFor="story-search" className="visually-hidden">
            {t("story.search")}
          </label>
          <Input
            id="story-search"
            type="search"
            placeholder={t("story.name")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <Button variant="outline" onClick={() => setSearch("")}>
              {t("common.clear")}
            </Button>
          )}
        </div>
      </div>
      {isLoading ? (
        <Loading type="cards" label={t("story.loading")} />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-6">
          {!search && showCreateStory && <StoryCreationDialog className="w-full" />}
          {filteredStories.length > 0 ? (
            filteredStories.map((story: Story, i) => (
              <StoryCard
                key={story.id}
                story={story}
                className="rise w-full"
                style={{ "--i": Math.min(i, 12) } as React.CSSProperties} aspectRatio="square" width={300} height={300} />
            ))
          ) : (
            <EmptyPlaceholder
              className="col-span-full"
              title={search ? t("story.none.search") : t("story.none")}
              description={search ? t("story.none.search.body") : t("story.none.body")}
            />
          )}
        </div>
      )}
    </div>
  );
};
