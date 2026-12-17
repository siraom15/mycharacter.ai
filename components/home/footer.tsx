import Link from "next/link";

/** The mast: the wordmark large over the site's real links. */
export function Footer() {
  return (
    <footer className="pt-[var(--section-gap)] pb-16">
      <div className="container flex flex-col gap-10">
        <p className="font-display text-display font-semibold leading-none tracking-[var(--tracking-display)]">
          MyCharacter.AI
        </p>
        <div className="flex flex-col gap-6 border-t border-rule pt-6 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Footer" className="flex flex-wrap gap-6">
            <Link href="/app/all-story" className="link">
              App
            </Link>
            <Link href="https://github.com/siraom15/mycharacter.ai/" target="_blank" className="link">
              GitHub
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
