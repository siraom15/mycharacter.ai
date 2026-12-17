import { StoryListPage } from "@/components/story/story-list-page";

export default function SavedStory() {
  return (
    <StoryListPage
      title="Saved Stories"
      description="Stories you've saved to read later."
      path="/me/saved"
      showCreateStory={false}
    />
  );
}
