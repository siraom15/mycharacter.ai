import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// Hum card stock: the classes live in app/globals.css (.btn and its modifiers),
// so every state (hover, focus, active, disabled, busy) is defined once.
const buttonVariants = cva("btn", {
  variants: {
    variant: {
      default: "btn--primary",
      destructive: "btn--danger",
      outline: "",
      secondary: "",
      ink: "btn--ink",
      ghost: "btn--quiet",
      link: "btn--link",
    },
    size: {
      default: "",
      sm: "btn--sm",
      lg: "btn--lg",
      icon: "btn--icon",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), className)}
        ref={ref}
        // An explicit type on every <button> (a Slot child keeps its own).
        {...(asChild ? {} : { type: type ?? "button" })}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
