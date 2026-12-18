import Link from "next/link";
import { Button } from "./button";
import { Icons } from "./icons";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/theme-toggle";

interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
  isLoggedIn: boolean;
  /** Replaces the App button, e.g. Sign in on public pages. */
  action?: { href: string; label: string };
  className?: string;
}

/** The slab: a torn paper bar with the wordmark and the page's one or two actions. */
export function Navbar({ isLoggedIn, action, className, ...props }: NavbarProps) {
  return (
    <header className={cn("sheet relative z-[var(--z-sticky-nav)]", className)} {...props}>
      <div className="paper-2 torn-bottom pb-2">
        <nav className="container flex h-[var(--nav-height)] items-center justify-between gap-6" aria-label="Main">
          <a href="/" className="wordmark" aria-label="MyCharacter.AI home">
            MyCharacter.AI
          </a>
          <div className="flex items-center gap-3">
            <ThemeToggle variant="icon" />
            <Link
              href="https://github.com/siraom15/mycharacter.ai/"
              target="_blank"
              className="btn btn--quiet btn--icon"
              aria-label="MyCharacter.AI on GitHub"
            >
              <Icons.gitHub className="h-6 w-6" aria-hidden="true" />
            </Link>
            {isLoggedIn ? (
              <form action="/auth/signout" method="post">
                <Button type="submit" variant="outline" size="sm">
                  Sign out
                </Button>
              </form>
            ) : (
              <Link href={action?.href ?? "/app/all-story"} className="btn btn--ink btn--sm">
                {action?.label ?? "App"}
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
