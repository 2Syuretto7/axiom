"use client";

import { ButtonLink } from "@/components/ui/Button";
import { usePlan } from "@/components/plan/plan";
import { FIRST_LESSON, useStoredLesson } from "./MyLesson";

/** The hero's one primary action, Learn, which opens today's session, and today's plan in one line. */
export function HeroAction() {
  const [plan] = usePlan();
  const stored = useStoredLesson();
  const place = stored ?? FIRST_LESSON;
  const line =
    plan === undefined
      ? " "
      : plan
        ? plan.today.line
        : stored
          ? `Opens ${place.title}, where you left off.`
          : `Opens the first lesson, ${place.title}.`;
  return (
    <>
      <div className="follow-in mt-10 short:mt-6" style={{ ["--delay" as string]: "520ms" }}>
        <ButtonLink href={plan === null ? place.href : "/learn"} variant="primary" prefetch={false}>
          Learn
        </ButtonLink>
      </div>
      <p
        className="follow-in mt-4 max-w-measure text-small text-ink-faint"
        style={{ ["--delay" as string]: "620ms" }}
        aria-live="polite"
      >
        {line}
      </p>
    </>
  );
}
