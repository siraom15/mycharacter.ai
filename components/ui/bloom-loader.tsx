import { cn } from "@/lib/utils";

// The garden's letter flowers, hopping one after another.
const BLOOMS = [
  { letter: "u", color: "text-coral" },
  { letter: "o", color: "text-[var(--color-accent-deep)]" },
  { letter: "x", color: "text-link" },
  { letter: "o", color: "text-[var(--color-bloom)]" },
];

/** Four hopping letters with a line saying what is loading. */
export function BloomLoader({ label, className }: { label: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="flex gap-0.5 font-display text-2xl font-semibold leading-none" aria-hidden="true">
        {BLOOMS.map((b, i) => (
          <span key={i} className={cn("hop inline-block", b.color)} style={{ "--i": i } as React.CSSProperties}>
            {b.letter}
          </span>
        ))}
      </span>
      <span className="font-semibold text-ink-2">{label}</span>
    </div>
  );
}
