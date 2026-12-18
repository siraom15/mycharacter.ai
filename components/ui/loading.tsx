"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";
import { Skeleton } from "./skeleton";

interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  type?: "content" | "card" | "dot";
}

/** Skeletons in the shape of what is coming: a grid of cards, or a page head. */
export function Loading({ className, type = "content", ...props }: LoadingProps) {
  const { t } = useI18n();
  if (type === "content") {
    return (
      <div className={cn("flex flex-col gap-6 p-10", className)} role="status" aria-label={t("common.loading")} {...props}>
        <Skeleton className="h-[220px] w-full !rounded-[32px]" />
        <Skeleton className="mt-4 h-8 w-1/3 max-w-[300px]" />
        <Skeleton className="aspect-[16/6] w-full !rounded-[32px]" />
      </div>
    );
  }
  return (
    <div
      className={cn("grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-6", className)}
      role="status"
      aria-label={t("common.loading")}
      {...props}
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="card flex flex-col gap-3 p-3 pb-5">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}
