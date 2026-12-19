"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { call } from "@/components/assess/api";
import { TutorPanel } from "@/components/tutor/TutorPanel";
import { useTutor } from "@/components/tutor/TutorContext";
import { Alert, Spinner } from "@/components/ui/Icons";
import type { SessionView, SlowView } from "@/lib/review/session";
import { FastCard } from "./FastCard";
import { SlowCard } from "./SlowCard";

// Review: a fast round of timed questions (System One), then a slow round of untimed problems
// (System Two). Every question is new, written for this review and checked before it is shown.

type Session = SessionView & { writing: boolean; canWrite: boolean };

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

/** The tutor on the review page: a slow problem is worked beside the lesson it was modelled on. */
function useReviewTutor() {
  const { registerHost, hostLessonId, open, active, setActive } = useTutor();
  useEffect(() => () => registerHost(null), [registerHost]);
  const work = useCallback(
    (view: SlowView, label: string) => {
      registerHost(view.lessonId);
      setActive({ scope: { kind: "question", lessonId: view.lessonId, questionId: view.questionId }, label }, { open: true });
    },
    [registerHost, setActive],
  );
  const panel =
    open && active && hostLessonId && active.scope.lessonId === hostLessonId ? (
      <TutorPanel key={active.scope.kind === "lesson" ? "lesson" : active.scope.questionId} active={active} />
    ) : null;
  return { work, panel };
}

export function ReviewRunner() {
  const [session, setSession] = useState<Session | null>(null);
  const [problem, setProblem] = useState("");
  const [running, setRunning] = useState<string | null>(null);
  const { work, panel } = useReviewTutor();

  const load = useCallback(async () => {
    try {
      const next = await call<Session>("/api/review");
      // Cards already on the page keep their own state; new ones are added.
      setSession((now) => {
        if (!now) return next;
        const fastIds = new Set(now.fast.map((f) => f.id));
        const slowIds = new Set(now.slow.map((s) => s.id));
        return {
          ...next,
          fast: [...now.fast, ...next.fast.filter((f) => !fastIds.has(f.id))],
          slow: [...now.slow, ...next.slow.filter((s) => !slowIds.has(s.id))],
        };
      });
      setProblem("");
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Your review could not be loaded.");
    }
  }, []);

  useEffect(() => {
    // Loading the day's review on arrival is the point of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  // While questions are being written, look again every twenty seconds.
  const waiting = Boolean(session && session.preparing > 0 && session.canWrite);
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(load, 20_000);
    return () => clearInterval(timer);
  }, [waiting, load]);

  const onRunning = useCallback((id: string, on: boolean) => setRunning((r) => (on ? id : r === id ? null : r)), []);

  if (!session) {
    return (
      <div>
        {!problem ? <p className="text-ink-secondary">Loading…</p> : null}
        {problem ? (
          <p role="alert" className="flex gap-2 text-small text-error">
            <Alert className="mt-0.5 shrink-0" />
            {problem}
          </p>
        ) : null}
      </div>
    );
  }

  const empty = !session.fast.length && !session.slow.length;

  return (
    <div>
      {empty && !session.preparing ? (
        <div className="max-w-measure border-t border-hairline pt-8">
          <p className="text-h5 text-ink">{session.topics ? "Nothing is due today." : "Nothing to review yet."}</p>
          <p className="mt-2 text-ink-secondary">
            {session.topics
              ? `${session.topics} ${session.topics === 1 ? "unit is" : "units are"} in review.${session.nextDue ? ` The next comes back on ${day(session.nextDue)}.` : ""}`
              : "Sit a unit quiz and its unit starts coming back here, spaced further apart each time it goes well."}
          </p>
          {!session.topics ? (
            <p className="mt-4">
              <Link href="/map" className="text-link underline-offset-4 hover:underline">
                Find a unit on the Map
              </Link>
            </p>
          ) : null}
        </div>
      ) : null}

      {session.preparing ? (
        <p className="flex max-w-measure gap-2 text-small text-ink-secondary" role="status">
          {session.canWrite ? <Spinner className="mt-0.5 shrink-0" /> : <Alert className="mt-0.5 shrink-0" />}
          {session.canWrite
            ? `New questions are being written and checked for ${session.preparing} ${session.preparing === 1 ? "topic" : "topics"}. They appear here when ready, usually within a few minutes.`
            : "New questions cannot be written on this deployment: its Anthropic API key is missing."}
        </p>
      ) : null}

      {session.fast.length ? (
        <section aria-labelledby="fast-round" className="mt-8">
          <h2 id="fast-round" className="text-h4 text-ink">
            Fast round
          </h2>
          <p className="mt-2 max-w-measure text-ink-secondary">
            Quick questions on a timer: answer from what you know, without working it all out. Each stays hidden until you press
            Start; when its time runs out, your answer is marked as it stands.
          </p>
          {session.fast.map((f, i) => (
            <FastCard
              key={f.id}
              view={f}
              number={i + 1}
              blocked={running !== null && running !== f.id}
              onRunning={(on) => onRunning(f.id, on)}
            />
          ))}
        </section>
      ) : null}

      {session.slow.length ? (
        <section aria-labelledby="slow-round" className="mt-12">
          <h2 id="slow-round" className="text-h4 text-ink">
            Slow round
          </h2>
          <p className="mt-2 max-w-measure text-ink-secondary">
            Untimed problems that need a full argument. Think it through, write it out, and work with the tutor.
          </p>
          {session.slow.map((s, i) => (
            <SlowCard key={s.id} view={s} number={i + 1} onWork={work} />
          ))}
        </section>
      ) : null}

      {problem ? (
        <p role="alert" className="mt-4 flex gap-2 text-small text-error">
          <Alert className="mt-0.5 shrink-0" />
          {problem}
        </p>
      ) : null}
      {panel}
    </div>
  );
}
