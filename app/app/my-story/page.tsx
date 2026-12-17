import { StoryListPage } from "@/components/story/story-list-page";

export default function MyStory() {
  return (
    <StoryListPage
      title="My Stories"
      description="Stories you've created, public and private."
      path="/me/stories"
    />
  );
}
