"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ComponentType } from "react";
import { Book, Cross, Gear, Nodes, Pages, Sidebar as SidebarIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { NAV_GROUPS } from "@/lib/nav";
import { useShell } from "./shell-state";

const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  "/": Book,
  "/map": Nodes,
  "/portfolio": Pages,
  "/settings": Gear,
};

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

/** The groups of links, shared by the laptop sidebar and the phone drawer. */
function NavGroups({ collapsible }: { collapsible: boolean }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
      {NAV_GROUPS.map(({ group, items }) => (
        <div key={group} className="mb-6">
          <p
            className={cn(
              "mb-2 px-2.5 font-mono text-mono-label uppercase text-fg-faint",
              collapsible && "sidebar-label",
            )}
          >
            {group}
          </p>
          <ul className="space-y-0.5">
            {items.map(({ href, label }) => {
              const active = isActive(pathname, href);
              const Icon = ICONS[href] ?? Book;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    title={collapsible ? label : undefined}
                    className={cn(
                      "flex h-9 items-center gap-3 px-2.5 py-1.5 text-body focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                      active
                        ? "bg-active-fill text-active"
                        : "text-fg-secondary hover:bg-raised hover:text-fg",
                    )}
                  >
                    <Icon className="shrink-0" />
                    <span className={cn("truncate", collapsible && "sidebar-label")}>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Wordmark({ collapsible }: { collapsible: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Axiom, home"
      className="flex h-14 shrink-0 items-center border-b border-line px-5 font-mono text-mono-section uppercase text-fg"
    >
      <span className={cn(collapsible && "sidebar-label")}>Axiom</span>
      {collapsible ? (
        <span aria-hidden="true" className="sidebar-mark">
          A
        </span>
      ) : null}
    </Link>
  );
}

/** On a laptop: the sidebar, 294px wide or collapsed to its icons. */
export function Sidebar() {
  const { collapsed, toggleCollapsed } = useShell();
  return (
    <aside className="sticky top-0 hidden h-dvh print:hidden flex-col overflow-hidden border-r border-line bg-canvas lg:flex">
      <Wordmark collapsible />
      <NavGroups collapsible />
      <div className="border-t border-line p-3">
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-pressed={collapsed}
          aria-label={collapsed ? "Expand the sidebar" : "Collapse the sidebar"}
          className="flex h-9 w-full items-center gap-3 px-2.5 text-small text-fg-secondary hover:bg-raised hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
        >
          <SidebarIcon className="shrink-0" />
          <span className="sidebar-label">Collapse</span>
        </button>
      </div>
    </aside>
  );
}

/** Below 1024px: the same links in a drawer over the page. */
export function Drawer() {
  const { drawerOpen, setDrawerOpen } = useShell();
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  // Following a link closes it.
  const shownFor = useRef(pathname);
  useEffect(() => {
    if (shownFor.current !== pathname) setDrawerOpen(false);
    shownFor.current = pathname;
  }, [pathname, setDrawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    opener.current = document.activeElement;
    panel.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
      if (e.key === "Tab" && panel.current) {
        // Keep focus inside while it is open.
        const focusable = [...panel.current.querySelectorAll<HTMLElement>("a, button")];
        const first = focusable[0];
        const last = focusable.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;
  return (
    <div className="fixed inset-0 z-40 lg:hidden print:hidden">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close the menu"
        onClick={() => setDrawerOpen(false)}
        className="absolute inset-0 bg-canvas/70"
      />
      <div
        ref={panel}
        id="app-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="drawer-panel absolute inset-y-0 left-0 flex w-[min(294px,85vw)] flex-col border-r border-line bg-canvas"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line pl-5 pr-2">
          <span className="font-mono text-mono-section uppercase text-fg">Axiom</span>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close the menu"
            className="flex size-10 items-center justify-center text-fg-secondary hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
          >
            <Cross />
          </button>
        </div>
        <NavGroups collapsible={false} />
      </div>
    </div>
  );
}
