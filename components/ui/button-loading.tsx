import { Button, type ButtonProps } from "@/components/ui/button";
import { ArrowPathIcon } from "@heroicons/react/24/outline";

interface ButtonLoadingProps extends ButtonProps {
  children: React.ReactNode;
  isLoading?: boolean;
}

/** A button that shows a spinner beside its label and is busy while a request runs. */
export function ButtonLoading({ children, isLoading = false, disabled, ...props }: ButtonLoadingProps) {
  return (
    <Button disabled={isLoading || disabled} aria-busy={isLoading || undefined} {...props}>
      {isLoading && <ArrowPathIcon className="h-5 w-5 shrink-0 motion-safe:animate-spin keep-motion" aria-hidden="true" />}
      {children}
    </Button>
  );
}
