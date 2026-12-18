import { Navbar } from "@/components/ui/navbar";
import { Band } from "@/components/home/band";
import { FreshCharacters } from "@/components/home/fresh-characters";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { StoryStats } from "@/components/home/story-stats";
import { StartBand } from "@/components/home/start-band";
import { Footer } from "@/components/home/footer";
import { RevealOnScroll } from "@/components/home/reveal-on-scroll";
import { getFreshCharacters } from "@/lib/public-data";
import type { LangParams } from "@/lib/i18n/server";

// The page is static and re-rendered in the background at most every 5 minutes,
// so visitors get it instantly while the community section stays current.
export const revalidate = 300;
// Only /en and /th exist; any other first segment is a 404, not this page.
export const dynamicParams = false;

export default async function Home({ params: { lang } }: LangParams) {
  const characters = await getFreshCharacters(8);
  return (
    <>
      <Navbar lang={lang} isLoggedIn={false} className="sticky top-0" />
      <Band lang={lang} />
      <HowItWorksSection lang={lang} />
      <FreshCharacters lang={lang} characters={characters} />
      <StoryStats lang={lang} />
      <StartBand lang={lang} />
      <Footer lang={lang} />
      <RevealOnScroll />
    </>
  );
}
