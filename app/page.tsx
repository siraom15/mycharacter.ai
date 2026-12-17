import { Navbar } from "@/components/ui/navbar";
import { Band } from "@/components/home/band";
import { StoryStats } from "@/components/home/story-stats";
import { Footer } from "@/components/home/footer";

export default function Home() {
  return (
    <>
      <Navbar isLoggedIn={false} className="sticky top-0" />
      <Band />
      <StoryStats />
      <Footer />
    </>
  );
}
