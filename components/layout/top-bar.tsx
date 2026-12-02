"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { NAV_ITEMS, isActive } from "@/lib/nav";
import {
  closeTutor,
  openTutor,
  TUTOR_PANEL_ID,
  TUTOR_TAB_ID,
  useTutorDocked,
  useTutorOpen,
} from "@/components/tutor/tutor-state";

/**
 * The top bar's links, the only navigation in Axiom: the wordmark on the left
 * (from the frame), then Map, Portfolio and Settings as evenly spaced text
 * links in one style, and Tutor on a page that has the tutor. Nothing is on a
 * sidebar, nothing floats over the page, and there is no search. On a phone,
 * where the pages do not all fit beside the name, Tutor stays and Menu drops
 * the pages down from the bar.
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
export function MainNav({ tutor = false }: { tutor?: boolean }) {
  return (
    <Suspense fallback={<Bar pathname={null} tutor={tutor} />}>
      <BarHere tutor={tutor} />
    </Suspense>
  );
}

function BarHere({ tutor }: { tutor: boolean }) {
  return <Bar pathname={usePathname()} tutor={tutor} />;
}

function Bar({ pathname, tutor }: { pathname: string | null; tutor: boolean }) {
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
      </nav>
      {tutor ? <TutorTab /> : null}
      <div className="flex items-center gap-6 md:hidden">
        <PhoneMenu pathname={pathname} />
      </div>
    </div>
  );
}

/**
 * The tutor is a tab in the top bar, never a floating button. It is there on
 * a page that has the tutor, opens and closes its panel, and reads as current
 * while the panel is open. Where the tutor is not on hand just then (a
 * capstone already sent, say), it stays in place, unavailable.
 */
function TutorTab() {
  const docked = useTutorDocked();
  const open = useTutorOpen();
  // The tutor loads with the rest of the page, a moment after the bar. Until it
  // has had that moment the tab is ready (pressed early, the tutor opens as soon
  // as it is there), so the tab looks the same from the first paint.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setWaited(true), 2000);
    return () => window.clearTimeout(t);
  }, []);
  const here = docked || !waited;
  return (
    <button
      id={TUTOR_TAB_ID}
      type="button"
      onClick={() => {
        if (!here) return;
        if (open) closeTutor();
        else openTutor();
      }}
      aria-disabled={here ? undefined : true}
      aria-expanded={here ? open : undefined}
      aria-controls={here && open ? TUTOR_PANEL_ID : undefined}
      className={cn(
        barLinkClass,
        "aria-expanded:text-fg aria-expanded:no-underline",
        "aria-disabled:cursor-default aria-disabled:text-fg-disabled aria-disabled:no-underline",
      )}
    >
      Tutor
    </button>
  );
}

/** Phones: Menu, in the top bar, drops the list of pages down from it. No drawer from the side. */
function PhoneMenu({ pathname }: { pathname: string | null }) {
  const [menuOpen, setMenuOpen] = useState(false);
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
                                "-mx-3 flex h-11 items-center justify-between gap-4 px-3 text-body",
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
