"use client";

import Link from "next/link";
import { ChevronRight, Menu, Search } from "@/components/ui/icons";
import { useSearchShortcut, useShell } from "./shell-state";

export type Crumb = { label: string; href?: string };

/** The 56px bar over the page: the menu on a phone, where you are, and search. */
export function TopBar({ crumbs }: { crumbs: Crumb[] }) {
  const { drawerOpen, setDrawerOpen, setSearchOpen } = useShell();
  const shortcut = useSearchShortcut();
  return (
    <header className="sticky top-0 z-30 flex print:hidden h-14 shrink-0 items-center gap-2 border-b border-line bg-canvas px-2 sm:px-6 lg:px-10">
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        aria-label="Open the menu"
        aria-expanded={drawerOpen}
        aria-controls="app-drawer"
        className="flex size-10 shrink-0 items-center justify-center text-fg-secondary hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus lg:hidden"
      >
        <Menu />
      </button>
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-1.5 text-small">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={`${c.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
                {i > 0 ? <ChevronRight className="shrink-0 text-fg-faint" /> : null}
                {c.href && !last ? (
                  <Link
                    href={c.href}
                    className="truncate text-fg-secondary hover:text-fg focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current={last ? "page" : undefined} className="truncate text-fg">
                    {c.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        aria-keyshortcuts="Control+K Meta+K"
        className="flex h-10 shrink-0 items-center gap-2 border-l border-line pl-3 pr-2 text-small text-fg-secondary hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
      >
        <Search />
        <span>Search</span>
        <kbd className="hidden h-6 items-center rounded-control border border-line px-1.5 font-mono text-mono-label text-fg-faint sm:inline-flex">
          {shortcut}
        </kbd>
      </button>
    </header>
  );
}
