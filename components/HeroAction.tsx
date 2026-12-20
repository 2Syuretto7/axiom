"use client";

import { ButtonLink } from "@/components/ui/Button";
import { usePlan } from "@/components/plan/plan";
import { FIRST_LESSON, useStoredLesson } from "./MyLesson";

/** The home page's one action, Learn, which opens today's session. */
export function HeroAction() {
  const [plan] = usePlan();
  const stored = useStoredLesson();
  const place = stored ?? FIRST_LESSON;
  return (
    <ButtonLink href={plan === null ? place.href : "/learn"} variant="primary" prefetch={false}>
      Learn
    </ButtonLink>
  );
}
