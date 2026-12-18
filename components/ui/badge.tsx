import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// A label on card stock: the body face a step smaller, sentence case, untracked.
const badgeVariants = cva(
  "inline-flex items-center rounded-pill px-3 min-h-[30px] text-sm font-semibold",
  {
    variants: {
      variant: {
        default: "bg-brand text-brand-ink",
        secondary: "bg-paper-3 text-ink-2",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "bg-stock text-ink",
        mint: "bg-mint text-brand-ink",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
