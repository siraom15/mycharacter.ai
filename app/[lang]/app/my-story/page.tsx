import { StoryListPage } from "@/components/story/story-list-page";
import { getT, type LangParams } from "@/lib/i18n/server";

export default function MyStory({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <StoryListPage
      title={t("story.mine.title")}
      description={t("story.mine.body")}
      path="/me/stories"
      tone="meadow"
    />
  );
}
