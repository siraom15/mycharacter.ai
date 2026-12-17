import { cn } from "@/lib/utils";
import { Skeleton } from "./skeleton";

interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: "content" | "card" | "dot";
}

/** Skeletons in the shape of what is coming: a grid of cards, or a page head. */
export function Loading({ className, type = "content", ...props }: LoadingProps) {
  if (type === "content") {
    return (
      <div className={cn("flex flex-col gap-6 p-10", className)} role="status" aria-label="Loading" {...props}>
        <Skeleton className="h-12 w-2/3 max-w-[520px]" />
        <Skeleton className="h-5 w-1/2 max-w-[380px]" />
        <Skeleton className="mt-6 aspect-[16/7] w-full rounded-card" />
      </div>
    );
  }
  return (
    <div
      className={cn("grid grid-cols-[repeat(auto-fill,minmax(min(100%,200px),1fr))] gap-8", className)}
      role="status"
      aria-label="Loading"
      {...props}
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <Skeleton className="aspect-square w-full rounded-card" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}
