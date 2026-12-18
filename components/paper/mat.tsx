import { cn } from "@/lib/utils";
import { tornSheet } from "@/lib/paper";

interface MatProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Colour of the sheet, a token such as var(--color-sugar). */
  color: string;
  seed: number;
  amp?: number;
}

/** A sheet torn on every side, its pale fibre core showing at the edge. Children sit on top. */
export function Mat({ color, seed, amp = 9, className, children, ...props }: MatProps) {
  const clipPath = tornSheet(seed, amp);
  return (
    <div className={cn("relative", className)} {...props}>
      <div aria-hidden="true" className="sheet absolute inset-0">
        <div className="absolute inset-0 bg-[var(--color-fringe)]" style={{ clipPath }} />
        <div className="grained absolute inset-[3px]" style={{ clipPath, backgroundColor: color }} />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
