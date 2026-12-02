"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { NAV_ITEMS, isActive } from "@/lib/nav";
import { useShell } from "./shell-state";

/**
 * The top bar's links, the only navigation in Axiom: the wordmark on the left
 * (from the frame), then Map, Portfolio, Settings and Search as evenly spaced
 * text links in one style. Nothing is on a sidebar. On a phone, where they do
 * not all fit beside the name, Search stays and Menu drops the pages down
 * from the bar.
 */

/** A text link in the top bar: small, in the link colour; the current page in the text colour. */
export const barLinkClass =
  "text-small text-link underline-offset-4 hover:underline aria-[current=page]:text-fg aria-[current=page]:no-underline";

const barLinks = NAV_ITEMS.filter((item) => item.href !== "/");

/**
 * Which link is current depends on the address, which a page with a parameter
 * that is not built ahead (a capstone, a review) knows only once it is open.
 * Until then the bar shows the same links with none marked.
 */
export function MainNav() {
  return (
    <Suspense fallback={<Bar pathname={null} />}>
      <BarHere />
    </Suspense>
  );
}

function BarHere() {
  return <Bar pathname={usePathname()} />;
}

function Bar({ pathname }: { pathname: string | null }) {
  const here = (href: string) => pathname !== null && isActive(pathname, href);
  return (
    <div className="flex items-center gap-6 print:hidden">
      <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
        {barLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={here(item.href) ? "page" : undefined}
            className={barLinkClass}
          >
            {item.label}
          </Link>
        ))}
        <SearchButton />
      </nav>
      <div className="flex items-center gap-6 md:hidden">
        <SearchButton />
        <PhoneMenu pathname={pathname} />
      </div>
    </div>
  );
}

function SearchButton() {
  const { setSearchOpen, setMenuOpen } = useShell();
  return (
    <button
      type="button"
      onClick={() => {
        setMenuOpen(false);
        setSearchOpen(true);
      }}
      aria-keyshortcuts="Control+K Meta+K"
      className={barLinkClass}
    >
      Search
    </button>
  );
}

/** Phones: Menu, in the top bar, drops the list of pages down from it. No drawer from the side. */
function PhoneMenu({ pathname }: { pathname: string | null }) {
  const { menuOpen, setMenuOpen } = useShell();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  // Following a link closes it.
  const shownFor = useRef(pathname);
  useEffect(() => {
    if (shownFor.current !== pathname) setMenuOpen(false);
    shownFor.current = pathname;
  }, [pathname, setMenuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const button = opener.current;
    panel.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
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
      button?.focus();
    };
  }, [menuOpen, setMenuOpen]);

  return (
    <>
      <button
        ref={opener}
        type="button"
        onClick={() => setMenuOpen(true)}
        aria-expanded={menuOpen}
        aria-controls="app-menu"
        className={barLinkClass}
      >
        Menu
      </button>
      {menuOpen
        ? createPortal(
            <div className="fixed inset-0 z-50 md:hidden print:hidden">
              <button
                type="button"
                tabIndex={-1}
                aria-label="Close the menu"
                onClick={() => setMenuOpen(false)}
                className="absolute inset-0 bg-canvas/70"
              />
              <div
                ref={panel}
                id="app-menu"
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
                className="menu-panel absolute inset-x-0 top-0 border-b border-line bg-canvas"
              >
                <div className="mx-auto w-full max-w-page px-4 sm:px-8">
                  <div className="flex h-14 items-center justify-between gap-6 border-b border-line">
                    <span className="font-mono text-mono-section uppercase text-fg">Menu</span>
                    <button
                      type="button"
                      onClick={() => setMenuOpen(false)}
                      className={barLinkClass}
                    >
                      Close
                    </button>
                  </div>
                  <nav aria-label="Main" className="py-2">
                    <ul>
                      {NAV_ITEMS.map((item) => {
                        const active = pathname !== null && isActive(pathname, item.href);
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={() => setMenuOpen(false)}
                              aria-current={active ? "page" : undefined}
                              className={cn(
                                "-mx-3 flex h-11 items-center justify-between gap-4 px-3 text-body focus-visible:-outline-offset-2",
                                active ? "bg-active-fill text-active" : "text-fg hover:bg-raised",
                              )}
                            >
                              <span>{item.label}</span>
                              <span
                                className={cn(
                                  "truncate font-mono text-mono-label uppercase",
                                  active ? "text-active" : "text-fg-faint",
                                )}
                              >
                                {item.short}
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
