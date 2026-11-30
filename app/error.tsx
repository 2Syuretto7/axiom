"use client";

import { useEffect } from "react";
import { Frame } from "@/components/layout/frame";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";

/** Shown when a page fails on the server. Nothing the learner did is lost. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Frame>
      <main id="main" className="flex flex-1 flex-col justify-center py-16 sm:py-24">
        <Eyebrow>Something went wrong</Eyebrow>
        <h1 className="mt-4 text-h3 sm:text-h3-large">This page did not load.</h1>
        <p className="mt-4 max-w-measure text-lead text-fg-secondary">
          Your progress is saved. Try again, and if it keeps happening, come back in a few minutes.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Button onClick={() => retry()}>Try again</Button>
          <Button href="/" variant="secondary">
            Go home
          </Button>
        </div>
      </main>
    </Frame>
  );
}
