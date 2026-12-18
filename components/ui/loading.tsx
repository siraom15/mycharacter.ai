"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";
import { BloomLoader } from "./bloom-loader";
import { Skeleton } from "./skeleton";

interface LoadingProps {
  /** What is coming: a whole page of cards or a form, a story, or only the cards or form. */
  type?: "page" | "form-page" | "story" | "cards" | "form";
  /** Says what is loading, e.g. "Loading stories…". */
  label?: string;
  className?: string;
}

const Cards = () => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,230px),1fr))] gap-6">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="card flex flex-col gap-3 p-3 pb-5">
        <Skeleton className="aspect-square w-full" />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    ))}
  </div>
);

const Form = () => (
  <div className="card flex max-w-3xl flex-col gap-6 p-6 sm:p-10">
    <Skeleton className="h-[120px] w-[120px] !rounded-card" />
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="flex max-w-md flex-col gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-[52px] w-full" />
      </div>
    ))}
    <Skeleton className="h-[54px] w-40" />
  </div>
);

const Header = () => <Skeleton className="h-[250px] w-full !rounded-[32px]" />;

const StoryHeader = () => (
  <div className="grained grid items-center gap-10 rounded-[32px] bg-sugar p-6 pb-32 sm:p-10 sm:pb-32 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
    <div className="flex flex-col gap-5">
      <Skeleton className="h-14 w-4/5" />
      <Skeleton className="h-6 w-full max-w-md" />
      <div className="mt-4 grid max-w-md grid-cols-2 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-28" />
        ))}
      </div>
    </div>
    <Skeleton className="aspect-square w-full max-w-[420px] !rounded-card lg:justify-self-end" />
  </div>
);

/** Sheets in the shape of what is coming, under a line saying what is loading. */
export function Loading({ type = "page", label, className }: LoadingProps) {
  const { t } = useI18n();
  const whole = type === "page" || type === "form-page" || type === "story";
  return (
    <div
      role="status"
      className={cn(
        "loading-in flex flex-col gap-8",
        whole && "mx-auto w-full max-w-[1280px] px-[var(--gutter)] py-10",
        className,
      )}
    >
      {whole && (type === "story" ? <StoryHeader /> : <Header />)}
      <BloomLoader label={label ?? t("common.loadingNow")} />
      {type === "form" || type === "form-page" ? <Form /> : <Cards />}
    </div>
  );
}
