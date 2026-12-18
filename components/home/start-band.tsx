import Link from "next/link";

/** The close: the page's one action again. */
export function StartBand() {
  return (
    <section aria-labelledby="start-head" className="py-[var(--section-gap-s)]" data-reveal>
      <div className="container">
        <div className="paper-stock flex flex-col items-start gap-6 rounded-card p-10 shadow-[var(--shadow-card)] md:flex-row md:items-center md:justify-between md:p-16">
          <div className="flex flex-col gap-3">
            <h2 id="start-head" className="text-section">
              Start your first story
            </h2>
            <p className="text-lead text-ink-2">Give it a name, then meet its characters.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/auth/signup" className="btn btn--primary btn--lg">
              Create an account
            </Link>
            <Link href="/auth/login" className="btn btn--lg">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
