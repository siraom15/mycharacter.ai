"use client";

import { cn } from "@/lib/utils";
import {
  ArrowLeftStartOnRectangleIcon,
  Bars3Icon,
  BoltIcon,
  BookOpenIcon,
  BookmarkIcon,
  ListBulletIcon,
  QuestionMarkCircleIcon,
  UserGroupIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useI18n } from "@/components/i18n/i18n-provider";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { usePath } from "@/lib/i18n/use-path";

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {}

function NavLink({ href, icon: Icon, children }: { href: string; icon: React.ElementType; children: React.ReactNode }) {
  const pathname = usePath();
  return (
    <li>
      <Link
        href={href}
        aria-current={pathname === href ? "page" : undefined}
        className="btn btn--quiet btn--sm w-full justify-start"
      >
        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
        {children}
      </Link>
    </li>
  );
}

function NavGroup({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p id={id} className="px-3 pb-1 text-sm text-ink-soft">
        {title}
      </p>
      <ul aria-labelledby={id} className="flex flex-col gap-1">
        {children}
      </ul>
    </div>
  );
}

function Preferences() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-4 px-3">
      <div className="flex flex-col gap-2">
        <p className="text-sm text-ink-soft">{t("lang.label")}</p>
        <LanguageSwitch />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-ink-soft">{t("theme.label")}</p>
        <ThemeToggle />
      </div>
    </div>
  );
}

function NavContent({ idPrefix }: { idPrefix: string }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-6">
      <NavGroup id={`${idPrefix}-discover`} title={t("nav.discover")}>
        <NavLink href="/app/all-story" icon={BookOpenIcon}>
          {t("nav.allStories")}
        </NavLink>
        <NavLink href="/app/characters" icon={UserGroupIcon}>
          {t("nav.characters")}
        </NavLink>
      </NavGroup>
      <NavGroup id={`${idPrefix}-library`} title={t("nav.library")}>
        <NavLink href="/app/my-story" icon={ListBulletIcon}>
          {t("nav.myStories")}
        </NavLink>
        <NavLink href="/app/saved-story" icon={BookmarkIcon}>
          {t("nav.savedStories")}
        </NavLink>
        <NavLink href="/app/generate-character" icon={BoltIcon}>
          {t("nav.quickGenerate")}
        </NavLink>
      </NavGroup>
      <NavGroup id={`${idPrefix}-settings`} title={t("nav.settings")}>
        <NavLink href="/app/profile" icon={UserCircleIcon}>
          {t("nav.profile")}
        </NavLink>
        <NavLink href="/app/guide" icon={QuestionMarkCircleIcon}>
          {t("nav.guide")}
        </NavLink>
        <li>
          <form action="/auth/signout" method="post">
            <button type="submit" className="btn btn--quiet btn--sm w-full justify-start">
              <ArrowLeftStartOnRectangleIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
              {t("nav.signOut")}
            </button>
          </form>
        </li>
      </NavGroup>
    </div>
  );
}

/** The app's own shell: a paper side panel on wide screens, a menu under 60rem. */
export function Sidebar({ className, ...props }: SidebarProps) {
  const { t } = useI18n();
  const pathname = usePath();
  const menuRef = useRef<HTMLDetailsElement>(null);
  // Close the phone menu once a link has taken you to a new page.
  useEffect(() => {
    if (menuRef.current) menuRef.current.open = false;
  }, [pathname]);

  return (
    <>
      {/* Wide screens: the side panel */}
      <aside
        className={cn(
          "paper-stock sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto border-r border-rule px-4 py-6 lg:flex",
          className,
        )}
        {...props}
      >
        <Link href="/" className="wordmark px-3" aria-label={t("common.home")}>
          MyCharacter.AI
        </Link>
        <nav aria-label={t("nav.app")}>
          <NavContent idPrefix="side" />
        </nav>
        <div className="mt-auto">
          <Preferences />
        </div>
      </aside>

      {/* Narrow screens: a top bar with the same links behind a menu */}
      <details ref={menuRef} className="group paper-stock sticky top-0 z-[var(--z-sticky-nav)] border-b border-rule lg:hidden">
        <summary className="flex h-[var(--nav-height)] cursor-pointer list-none items-center justify-between px-[var(--gutter)] [&::-webkit-details-marker]:hidden">
          <span className="wordmark">MyCharacter.AI</span>
          <span className="btn btn--sm">
            <Bars3Icon className="h-5 w-5" aria-hidden="true" />
            {t("nav.menu")}
          </span>
        </summary>
        <nav aria-label={t("nav.appMenu")} className="flex flex-col gap-6 px-[var(--gutter)] pb-6">
          <NavContent idPrefix="menu" />
          <Preferences />
        </nav>
      </details>
    </>
  );
}
