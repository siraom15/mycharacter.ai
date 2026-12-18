import * as React from "react";

import { cn } from "@/lib/utils";

/** A text box that starts roomy and grows with what is written (browsers without field-sizing scroll). */
const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, rows = 5, ...props }, ref) => (
    <textarea ref={ref} rows={rows} className={cn("field field--area", className)} {...props} />
  ),
);
Textarea.displayName = "Textarea";

export { Textarea };
