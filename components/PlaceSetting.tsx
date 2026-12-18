"use client";

import { Button } from "@/components/ui/Button";
import { forgetLesson, useStoredLesson } from "./MyLesson";

/** The lesson this browser remembers, and a way to forget it. */
export function PlaceSetting() {
  const stored = useStoredLesson();
  return (
    <div>
      <p className="max-w-measure text-ink-secondary" aria-live="polite">
        {stored
          ? `This device remembers your place: ${stored.title}. My lesson on the home page opens it.`
          : "This device has no place kept yet. My lesson on the home page opens the first lesson until you open another."}
      </p>
      {stored ? (
        <div className="mt-5">
          <Button onClick={forgetLesson}>Forget my place</Button>
        </div>
      ) : null}
    </div>
  );
}
