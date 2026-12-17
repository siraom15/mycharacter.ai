import { StoryListPage } from "@/components/story/story-list-page";

export default function AllStory() {
  return (
    <StoryListPage
      title="All Stories"
      description="Every public story on MyCharacter.AI."
      path="/stories"
    />
  );
}
