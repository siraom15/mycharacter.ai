import Image from "next/image";
import Link from "next/link";
import type { GalleryCharacter } from "@/interface";

/** The newest characters from public stories, read on the server. Hidden when there are none. */
export function FreshCharacters({ characters }: { characters: GalleryCharacter[] }) {
  if (characters.length === 0) return null;
  return (
    <section aria-labelledby="fresh-head" className="py-[var(--section-gap-s)]" data-reveal>
      <div className="container flex flex-col gap-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3">
            <h2 id="fresh-head" className="text-section">
              Fresh from the community
            </h2>
            <p className="text-lead text-ink-2">The newest characters from public stories.</p>
          </div>
          <Link href="/app/characters" className="btn self-start sm:self-auto">
            Browse all characters
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {characters.map((c, i) => (
            <li key={c.id} className="rise" style={{ "--i": i } as React.CSSProperties}>
              <Link
                href={`/app/story/${c.story.id}`}
                className="group flex flex-col gap-3 rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-focus)]"
              >
                <div className="paper-2 relative aspect-square overflow-hidden rounded-card shadow-[var(--shadow-card)] transition-[translate] duration-short ease-snap group-hover:-translate-y-1">
                  {c.cover_url ? (
                    <Image src={c.cover_url} alt="" fill sizes="(min-width: 48rem) 25vw, 50vw" className="object-cover" />
                  ) : null}
                </div>
                <span className="flex flex-col gap-0.5 px-1">
                  <span className="text-lg font-semibold leading-tight">{c.name}</span>
                  <span className="text-sm text-ink-soft">in {c.story.name}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
