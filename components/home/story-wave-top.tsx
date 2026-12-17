import { cn } from "@/lib/utils";

/** A torn top edge for a yellow sheet: the pale fibre core shows a pixel proud above the tear. */
export function StoryWaveTop({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("relative h-[18px] w-full", className)}>
      <div className="torn-top absolute inset-x-0 top-0 h-[18px] bg-[var(--color-fringe)]" />
      <div className="torn-top absolute inset-x-0 top-[2px] h-[16px] bg-sun [background-image:var(--grain),var(--fibre)]" />
    </div>
  );
}
