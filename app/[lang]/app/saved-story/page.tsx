import { StoryListPage } from "@/components/story/story-list-page";
import { getT, type LangParams } from "@/lib/i18n/server";

export default function SavedStory({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <StoryListPage
      title={t("story.saved.title")}
      description={t("story.saved.body")}
      path="/me/saved"
      tone="tan"
      showCreateStory={false}
    />
  );
}
