"use client";

import { useEffect } from "react";
import { TopBar } from "@/components/shell/TopBar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Eyebrow, Frame } from "@/components/ui/Frame";

/** A page failed only because a newer version of Axiom was deployed. */
function isStale(error: unknown) {
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  return /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Failed to find Server Action/i.test(text);
}

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const stale = isStale(error);

  useEffect(() => {
    if (stale) {
      const timer = setTimeout(() => window.location.reload(), 1500);
      return () => clearTimeout(timer);
    }
    console.error(error);
  }, [error, stale]);

  return (
    <>
      <TopBar signedOut />
      <main id="main" className="flex min-h-dvh flex-col pt-topbar">
        <Frame className="flex flex-1 flex-col justify-center py-16 sm:py-24">
          <Eyebrow>{stale ? "Updated" : "Something went wrong"}</Eyebrow>
          <h1 className="mt-4 text-h3 sm:text-h3-lg">{stale ? "Axiom was updated." : "This page did not load."}</h1>
          <p className="mt-4 max-w-measure text-lead text-ink-secondary" role="status">
            {stale
              ? "A newer version is ready. This page reloads itself."
              : "Your work is saved. Try again, or come back in a few minutes."}
          </p>
          {stale ? null : (
            <div className="mt-10 flex flex-wrap gap-4">
              <Button variant="primary" onClick={() => retry()}>
                Try again
              </Button>
              <ButtonLink href="/">Go home</ButtonLink>
            </div>
          )}
        </Frame>
      </main>
    </>
  );
}
