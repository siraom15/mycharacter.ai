import { Navbar } from "@/components/ui/navbar";
import { Band } from "@/components/home/band";
import { FreshCharacters } from "@/components/home/fresh-characters";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { StoryStats } from "@/components/home/story-stats";
import { StartBand } from "@/components/home/start-band";
import { Footer } from "@/components/home/footer";
import { RevealOnScroll } from "@/components/home/reveal-on-scroll";
import { getFreshCharacters } from "@/lib/public-data";

// The page is static and re-rendered in the background at most every 5 minutes,
// so visitors get it instantly while the community section stays current.
export const revalidate = 300;

export default async function Home() {
  const characters = await getFreshCharacters(8);
  return (
    <>
      <Navbar isLoggedIn={false} className="sticky top-0" />
      <Band />
      <FreshCharacters characters={characters} />
      <HowItWorksSection />
      <StoryStats />
      <StartBand />
      <Footer />
      <RevealOnScroll />
    </>
  );
}
