import { STYLES } from "@/lib/image/styles";

const STEPS = [
  {
    title: "Start a story",
    body: "Name the book, film or world your characters come from. Stories start private until you share them.",
  },
  {
    title: "Describe a character",
    body: "Write what they look like, pick a style and generate. Regenerate until it feels right, then save it.",
  },
  {
    title: "Explore and share",
    body: "Browse public stories and characters, upvote and save your favourites, and share a story's link.",
  },
];

/** The three steps, with the real list of styles. */
export function HowItWorksSection() {
  return (
    <section aria-labelledby="how-head" className="py-[var(--section-gap-s)]" data-reveal>
      <div className="container flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <h2 id="how-head" className="text-section">
            Three steps to your cast
          </h2>
          <p className="text-lead text-ink-2">From a name to a whole set of characters.</p>
        </div>
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="paper-stock rise flex flex-col gap-3 rounded-card p-8 shadow-[var(--shadow-card)]"
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="font-display text-display-s font-semibold leading-none text-brand-deep num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="text-title">{step.title}</h3>
              <p className="text-ink-2">{step.body}</p>
              {i === 1 && (
                <ul className="mt-1 flex flex-wrap gap-2" aria-label="Styles">
                  {STYLES.map((s) => (
                    <li
                      key={s.id}
                      className="inline-flex min-h-[28px] items-center rounded-pill bg-paper-3 px-3 text-sm font-semibold text-ink-2"
                      title={s.description}
                    >
                      {s.label}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
