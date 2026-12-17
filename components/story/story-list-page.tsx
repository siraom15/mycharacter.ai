"use client";

import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { StoryList } from "@/components/story/story-list";
import { useApi } from "@/lib/api/client";
import type { Story } from "@/interface";

interface StoryListPageProps {
  title: string;
  description: string;
  /** API path to list from, e.g. "/stories" or "/me/saved". */
  path: string;
  showCreateStory?: boolean;
}

/** A page that lists stories from one API endpoint, with loading and error states. */
export function StoryListPage({ title, description, path, showCreateStory = true }: StoryListPageProps) {
  const { data, error, isLoading, mutate } = useApi<Story[]>(`${path}?limit=50`);

  return (
    <div className="p-4">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight bg-gradient-to-r from-teal-400 to-yellow-400 text-transparent bg-clip-text">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Separator className="my-4" />
      {error ? (
        <div className="rounded-md border border-dashed p-6 text-center space-y-3">
          <p className="text-sm">{error.message}</p>
          <Button size="sm" variant="outline" onClick={() => mutate()}>
            Try again
          </Button>
        </div>
      ) : (
        <StoryList stories={data?.data ?? []} isLoading={isLoading} showCreateStory={showCreateStory} />
      )}
    </div>
  );
}
