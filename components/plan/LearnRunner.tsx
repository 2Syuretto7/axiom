"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowLink, ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Frame";
import { StatusLabel } from "@/components/ui/Status";
import { FIRST_LESSON, useStoredLesson } from "@/components/MyLesson";
import { usePlan, type Today } from "./plan";

/** Opens the next step of today's session at once; shows the day when there is nothing left to open. */
export function LearnRunner() {
  const router = useRouter();
  const [plan] = usePlan();
  const stored = useStoredLesson();
  const target = plan === null ? (stored ?? FIRST_LESSON).href : plan?.today.next?.href;
  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);
  if (plan === undefined || target) {
    return (
      <p className="text-ink-faint" aria-live="polite">
        Opening today’s session…
      </p>
    );
  }
  return <Day today={plan!.today} />;
}

function Day({ today }: { today: Today }) {
  const headline = today.rest
    ? `${today.weekday} is a rest day.`
    : today.steps.length
      ? "Done for today."
      : "Nothing is due today.";
  return (
    <div className="max-w-measure">
      <Eyebrow>
        Week {today.week} · {today.weekday}
        {today.consolidation ? " · Review week" : ""}
      </Eyebrow>
      <h1 className="mt-3 text-page-title">{headline}</h1>
      <p className="mt-3 text-ink-secondary">Tomorrow: {today.tomorrow}.</p>
      {today.steps.length ? (
        <ul className="mt-8 border-t border-hairline">
          {today.steps.map((s) => (
            <li key={s.href} className="flex items-center justify-between gap-4 border-b border-hairline py-3">
              <span>{s.label}</span>
              <StatusLabel state={s.done ? "done" : "next"}>{s.done ? "Done" : "To do"}</StatusLabel>
            </li>
          ))}
        </ul>
      ) : null}
      {today.keepGoing ? (
        <div className="mt-10">
          <p className="text-small text-ink-faint">{today.rest ? "If you want to study anyway:" : "If you want to keep going:"}</p>
          <div className="mt-3">
            <ButtonLink href={today.keepGoing.href}>{today.keepGoing.label}</ButtonLink>
          </div>
        </div>
      ) : null}
      {today.courses.length ? (
        <p className="mt-10 text-small text-ink-faint">
          Under way: {today.courses.join(", ")}. They take turns, one piece of work a day.
        </p>
      ) : null}
      <Pace today={today} />
      <p className="mt-10 text-small">
        <ArrowLink href="/">Home</ArrowLink>
      </p>
    </div>
  );
}

function Pace({ today }: { today: Today }) {
  const { doneMinutes, totalMinutes, weeksLeft } = today.pace;
  if (!doneMinutes) return null;
  const share = Math.round((100 * doneMinutes) / totalMinutes);
  return (
    <p className="mt-10 text-small text-ink-faint">
      {share}% of the written lessons are finished, by their estimated time.
      {weeksLeft !== null ? ` At your pace so far, the rest takes about ${weeksLeft} weeks.` : ""}
    </p>
  );
}
