import Link from "next/link";
import { Button } from "./button";
import { Icons } from "./icons";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { getT } from "@/lib/i18n/server";

interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
  lang: string;
  isLoggedIn: boolean;
  /** Replaces the App button, e.g. Sign in on public pages. */
  action?: { href: string; label: string };
  className?: string;
}

/** The slab: a torn paper bar with the wordmark and the page's one or two actions. */
export function Navbar({ lang, isLoggedIn, action, className, ...props }: NavbarProps) {
  const t = getT(lang);
  return (
    <header className={cn("sheet relative z-[var(--z-sticky-nav)]", className)} {...props}>
      <div className="paper-2 torn-bottom pb-2">
        <nav className="container flex h-[var(--nav-height)] items-center justify-between gap-2 sm:gap-6" aria-label={t("nav.main")}>
          <a href="/" className="wordmark max-sm:text-base" aria-label={t("common.home")}>
            MyCharacter.AI
          </a>
          <div className="flex items-center gap-1 sm:gap-3">
            <LanguageSwitch variant="button" />
            <ThemeToggle variant="icon" />
            <Link
              href="https://github.com/siraom15/mycharacter.ai/"
              target="_blank"
              className="btn btn--quiet btn--icon max-sm:hidden"
              aria-label={t("nav.github")}
            >
              <Icons.gitHub className="h-6 w-6" aria-hidden="true" />
            </Link>
            {isLoggedIn ? (
              <form action="/auth/signout" method="post">
                <Button type="submit" variant="outline" size="sm">
                  {t("nav.signOut")}
                </Button>
              </form>
            ) : (
              <Link href={action?.href ?? "/app/all-story"} className="btn btn--ink btn--sm">
                {action?.label ?? t("nav.app")}
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
