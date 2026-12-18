import { cn } from "@/lib/utils";
import { Garden } from "./garden";

const TONES = { sugar: "bg-sugar", meadow: "bg-meadow", tan: "bg-tan" };

interface PageHeaderProps {
  title: string;
  description: string;
  tone?: keyof typeof TONES;
  seed?: number;
  children?: React.ReactNode;
}

/** The top of an app page: its name set big on a coloured sheet, with the garden along the foot. */
export function PageHeader({ title, description, tone = "sugar", seed = 3, children }: PageHeaderProps) {
  return (
    <header className={cn("grained relative isolate overflow-hidden rounded-[32px] px-6 pb-32 pt-8 sm:px-10 sm:pt-10", TONES[tone])}>
      <Garden variant="low" seed={seed} className="-z-10 h-[64px]" />
      <div className="flex flex-col gap-3">
        <h1 className="text-display-s">{title}</h1>
        <p className="max-w-[46ch] text-lead text-ink-2">{description}</p>
        {children}
      </div>
    </header>
  );
}
