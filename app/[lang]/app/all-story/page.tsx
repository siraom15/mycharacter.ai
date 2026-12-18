import { StoryListPage } from "@/components/story/story-list-page";
import { getT, type LangParams } from "@/lib/i18n/server";

export default function AllStory({ params }: LangParams) {
  const t = getT(params.lang);
  return (
    <StoryListPage
      title={t("story.all.title")}
      description={t("story.all.body")}
      path="/stories"
    />
  );
}
