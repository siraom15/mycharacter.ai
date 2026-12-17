import { cn } from "@/lib/utils";

interface EmptyPlaceholderProp extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  title: string;
  description: string;
  /** The one action that fills this space. */
  action?: React.ReactNode;
}

/** An empty state on a pale paper well: what is empty, why it matters, one action. */
export function EmptyPlaceholder({ className, title, description, action, ...props }: EmptyPlaceholderProp) {
  return (
    <div
      {...props}
      className={cn("paper-2 flex min-h-[280px] flex-col items-start justify-center gap-3 rounded-card p-10", className)}
    >
      <h3 className="text-title">{title}</h3>
      <p className="text-ink-soft max-w-[48ch]">{description}</p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
