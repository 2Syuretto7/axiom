import Link from "next/link";
import type { ReactNode } from "react";

/**
 * The quiet page frame used outside the app shell: a 56px header with the
 * Axiom label, the page, and an optional footer, all within the 1440px
 * column and the specification's gutters. The header stays at the top of the
 * screen while the page scrolls beneath it.
 */
export function Frame({
  children,
  headerRight,
  footer,
}: {
  children: ReactNode;
  headerRight?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-page flex-col px-4 sm:px-8">
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-line bg-canvas print:static">
        <Link href="/" className="font-mono text-mono-section uppercase text-fg">
          Axiom
        </Link>
        {headerRight}
      </header>
      {children}
      {footer ? (
        <footer className="flex h-14 shrink-0 items-center border-t border-line">{footer}</footer>
      ) : null}
    </div>
  );
}
