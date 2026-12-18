import { cn } from "@/lib/utils";
import { Garden } from "@/components/paper/garden";

interface EmptyPlaceholderProp extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  title: string;
  description: string;
  /** The one action that fills this space. */
  action?: React.ReactNode;
}

/** An empty state on a meadow with bare ground: what is empty, why it matters, one action. */
export function EmptyPlaceholder({ className, title, description, action, ...props }: EmptyPlaceholderProp) {
  return (
    <div
      {...props}
      className={cn(
        "grained relative isolate flex min-h-[340px] flex-col items-start gap-3 overflow-hidden rounded-[32px] bg-meadow p-6 pb-28 sm:p-10 sm:pb-28",
        className,
      )}
    >
      <Garden variant="low" plants={false} seed={44} className="-z-10 h-[64px]" />
      <h3 className="text-2xl">{title}</h3>
      <p className="max-w-[48ch] text-ink-2">{description}</p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
