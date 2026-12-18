import { Garden } from "@/components/paper/garden";
import { cn } from "@/lib/utils";

/** Stands in for a character that has no picture yet: its first letter over the garden. */
export function NoPicture({ name, className }: { name: string; className?: string }) {
  // A Thai name may open with a vowel written before its consonant, and marks sit on the letter.
  const letter = /^[เ-ไ]?\P{M}\p{M}*/u.exec(name.trim())?.[0] ?? "?";
  return (
    <div className={cn("grained relative isolate flex aspect-square w-full items-center justify-center overflow-hidden rounded-stock bg-meadow pb-[18%]", className)} aria-hidden="true">
      <Garden variant="low" plants={false} seed={name.length + 5} className="-z-10 h-[22%]" />
      <span className="font-display text-[length:clamp(4rem,9vw,7rem)] font-semibold leading-none text-mint-deep">{letter}</span>
    </div>
  );
}
