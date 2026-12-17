"use client";

import { Story } from "@/interface";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useState } from "react";
import { Loading } from "../ui/loading";
import { StoryCreationDialog } from "./story-creation-dialog";
import Link from "next/link";
import { StoryCard } from "./story-card";
import { EmptyPlaceholder } from "../ui/empty-placeholder";

interface StoryListProps {
  stories: Story[];
  isLoading: boolean;
  showCreateStory?: boolean;
}

export const StoryList = ({ stories, isLoading, showCreateStory = true }: StoryListProps) => {
  const [search, setSearch] = useState<string>("");
  // Filter stories by search
  const filteredStories = stories.filter((story) => story.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl num">{filteredStories.length} Stories</h2>
        <div className="flex w-full max-w-sm items-center gap-2">
          <label htmlFor="story-search" className="visually-hidden">
            Search stories by name
          </label>
          <Input
            id="story-search"
            type="search"
            placeholder="Story Name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <Button variant="outline" onClick={() => setSearch("")}>
              Clear
            </Button>
          )}
        </div>
      </div>
      {isLoading ? (
        <Loading type="card" />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,200px),1fr))] gap-8">
          {!search && showCreateStory && <StoryCreationDialog className="w-full" />}
          {filteredStories.length > 0 ? (
            filteredStories.map((story: Story) => (
              <Link
                href={`/app/story/${story.id}`}
                key={story.id}
                className="rounded-card transition-[translate] duration-short ease-snap hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-focus)]"
              >
                <StoryCard story={story} className="w-full" aspectRatio="square" width={300} height={300} />
              </Link>
            ))
          ) : (
            <EmptyPlaceholder
              className="col-span-full"
              title={search ? "No stories match that name" : "No stories yet"}
              description={search ? "Try another name, or clear the search." : "Start by creating a new story."}
            />
          )}
        </div>
      )}
    </div>
  );
};
