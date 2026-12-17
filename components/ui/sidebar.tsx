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
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ThemeToggle } from "@/components/theme/theme-toggle";

interface SidebarProps extends React.HTMLAttributes<HTMLElement> {}

function NavLink({ href, icon: Icon, children }: { href: string; icon: React.ElementType; children: React.ReactNode }) {
  const pathname = usePathname();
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

function NavContent({ idPrefix }: { idPrefix: string }) {
  return (
    <div className="flex flex-col gap-6">
      <NavGroup id={`${idPrefix}-discover`} title="Discover">
        <NavLink href="/app/all-story" icon={BookOpenIcon}>
          All Stories
        </NavLink>
        <NavLink href="/app/characters" icon={UserGroupIcon}>
          Characters
        </NavLink>
      </NavGroup>
      <NavGroup id={`${idPrefix}-library`} title="Library">
        <NavLink href="/app/my-story" icon={ListBulletIcon}>
          My Stories
        </NavLink>
        <NavLink href="/app/saved-story" icon={BookmarkIcon}>
          Saved Stories
        </NavLink>
        <NavLink href="/app/generate-character" icon={BoltIcon}>
          Quick Generate Character
        </NavLink>
      </NavGroup>
      <NavGroup id={`${idPrefix}-settings`} title="Settings">
        <NavLink href="/app/profile" icon={UserCircleIcon}>
          Profile
        </NavLink>
        <NavLink href="/app/guide" icon={QuestionMarkCircleIcon}>
          How it works
        </NavLink>
        <li>
          <form action="/auth/signout" method="post">
            <button type="submit" className="btn btn--quiet btn--sm w-full justify-start">
              <ArrowLeftStartOnRectangleIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
              Signout
            </button>
          </form>
        </li>
      </NavGroup>
    </div>
  );
}

/** The app's own shell: a paper side panel on wide screens, a menu under 60rem. */
export function Sidebar({ className, ...props }: SidebarProps) {
  const pathname = usePathname();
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
          "paper-2 sticky top-0 hidden h-dvh flex-col gap-8 overflow-y-auto border-r border-rule px-4 py-6 lg:flex",
          className,
        )}
        {...props}
      >
        <Link href="/" className="wordmark px-3" aria-label="MyCharacter.AI home">
          MyCharacter.AI
        </Link>
        <nav aria-label="App">
          <NavContent idPrefix="side" />
        </nav>
        <div className="mt-auto flex flex-col gap-2 px-3">
          <p className="text-sm text-ink-soft">Theme</p>
          <ThemeToggle />
        </div>
      </aside>

      {/* Narrow screens: a top bar with the same links behind a menu */}
      <details ref={menuRef} className="group paper-2 sticky top-0 z-[var(--z-sticky-nav)] border-b border-rule lg:hidden">
        <summary className="flex h-[var(--nav-height)] cursor-pointer list-none items-center justify-between px-[var(--gutter)] [&::-webkit-details-marker]:hidden">
          <span className="wordmark">MyCharacter.AI</span>
          <span className="btn btn--sm">
            <Bars3Icon className="h-5 w-5" aria-hidden="true" />
            Menu
          </span>
        </summary>
        <nav aria-label="App menu" className="flex flex-col gap-6 px-[var(--gutter)] pb-6">
          <NavContent idPrefix="menu" />
          <div className="flex flex-col gap-2 px-3">
            <p className="text-sm text-ink-soft">Theme</p>
            <ThemeToggle />
          </div>
        </nav>
      </details>
    </>
  );
}
