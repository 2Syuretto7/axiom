import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The page frame every page sits in: a 56px top bar with the Axiom wordmark,
 * the page, and an optional footer, all within the 1440px column and the
 * specification's gutters, so every page's left edge lines up with the
 * wordmark. The bar stays at the top of the screen while the page scrolls
 * beneath it. `nav` is the rest of the bar (components/layout/top-bar.tsx);
 * signing in and the error pages show the name alone.
 */
export function Frame({
  children,
  nav,
  footer,
}: {
  children: ReactNode;
  nav?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-page flex-col px-4 sm:px-8">
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-6 border-b border-line bg-canvas print:hidden">
        <Link href="/" className="font-mono text-mono-section uppercase text-fg">
          Axiom
        </Link>
        {nav}
      </header>
      {children}
      {footer ? (
        <footer className="flex h-14 shrink-0 items-center border-t border-line">{footer}</footer>
      ) : null}
    </div>
  );
}
