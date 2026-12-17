"use client";

import { ButtonLink } from "@/components/ui/Button";
import { FIRST_LESSON, useStoredLesson } from "./MyLesson";

/** The hero's one primary action, and a sentence on what it will do. */
export function HeroAction() {
  const stored = useStoredLesson();
  const place = stored ?? FIRST_LESSON;
  return (
    <>
      <div className="follow-in mt-10 short:mt-6" style={{ ["--delay" as string]: "520ms" }}>
        <ButtonLink href={place.href} variant="primary">
          My lesson
        </ButtonLink>
      </div>
      <p className="follow-in mt-4 text-small text-ink-faint" style={{ ["--delay" as string]: "620ms" }}>
        {stored ? `Opens ${place.title}, where you left off.` : `Opens the first lesson, ${place.title}.`}
      </p>
    </>
  );
}
