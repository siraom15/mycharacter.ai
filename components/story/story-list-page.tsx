"use client";

import { Button } from "@/components/ui/button";
import { StoryList } from "@/components/story/story-list";
import { useApi } from "@/lib/api/client";
import type { Story } from "@/interface";
import { useSession } from "@/components/auth/session-context";
import { PageHeader } from "@/components/paper/page-header";
import { useI18n } from "@/components/i18n/i18n-provider";

interface StoryListPageProps {
  title: string;
  description: string;
  /** API path to list from, e.g. "/stories" or "/me/saved". */
  path: string;
  showCreateStory?: boolean;
  tone?: "sugar" | "meadow" | "tan";
}

/** A page that lists stories from one API endpoint, with loading, empty and error states. */
export function StoryListPage({ title, description, path, showCreateStory = true, tone = "sugar" }: StoryListPageProps) {
  const { data, error, isLoading, mutate } = useApi<Story[]>(`${path}?limit=50`);
  const { signedIn } = useSession();
  const { t, errorText } = useI18n();

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <PageHeader title={title} description={description} tone={tone} seed={title.length} />
      {error ? (
        <div className="card flex flex-col items-start gap-4 rounded-card p-10" role="alert">
          <p>{errorText(error)}</p>
          <Button variant="outline" size="sm" onClick={() => mutate()}>
            {t("common.tryAgain")}
          </Button>
        </div>
      ) : (
        <StoryList stories={data?.data ?? []} isLoading={isLoading || !data} showCreateStory={showCreateStory && signedIn} />
      )}
    </div>
  );
}
