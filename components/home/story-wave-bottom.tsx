import { cn } from "@/lib/utils";

interface StoryWaveBottomProps extends React.HTMLAttributes<HTMLDivElement> {}

/** A torn bottom edge for a yellow sheet, its fibre twin a pixel proud beneath. */
export function StoryWaveBottom({ className, ...props }: StoryWaveBottomProps) {
  return (
    <div aria-hidden="true" className={cn("relative h-[18px] w-full", className)} {...props}>
      <div className="torn-bottom absolute inset-x-0 top-0 h-[18px] bg-[var(--color-fringe)]" />
      <div className="torn-bottom absolute inset-x-0 top-0 h-[16px] bg-sun [background-image:var(--grain),var(--fibre)]" />
    </div>
  );
}
