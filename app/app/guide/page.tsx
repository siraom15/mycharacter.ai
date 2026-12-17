import Link from "next/link";
import { HowItWorks } from "@/components/onboarding/how-it-works";

export default function GuidePage() {
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-[var(--gutter)] py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl">How it works</h1>
        <p className="text-ink-2">Stories hold your characters. Here&apos;s how to make and share them.</p>
      </header>
      <HowItWorks />
      <div className="flex flex-wrap gap-3">
        <Link href="/app/my-story" className="btn btn--primary">
          Go to my stories
        </Link>
        <Link href="/app/characters" className="btn">
          Browse characters
        </Link>
      </div>
    </div>
  );
}
