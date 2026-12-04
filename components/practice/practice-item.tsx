"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type RefObject } from "react";
import {
  answerPracticeItem,
  appealPracticeItem,
  reportPracticeProblem,
  showPracticeHint,
  showPracticeSolution,
  startPracticeItem,
  type PracticeOutcome,
} from "@/app/actions/learn";
import { Button } from "@/components/ui/button";
import { openTutor } from "@/components/tutor/tutor-dock";
import { Eyebrow } from "@/components/ui/eyebrow";
import { StatusTag } from "@/components/ui/status-tag";
import type { Answer, CheckResult } from "@/lib/assess/answers";
import type { PublicItem } from "@/lib/assess/public-item";
import { clockShort, clockWords } from "@/lib/learn/clock-words";
import type { Timing } from "@/lib/learn/store";
import { activateQuestion, forgetQuestion, reportQuestion } from "./active-question";
import { AnswerBox, CheckRefused } from "./answer-box";

/** Rendered on the server by renderMarkdown, which escapes raw HTML. */
function Html({ html, className }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** How a question stood when the page was drawn. */
export type QuestionStart = {
  solved: boolean;
  revealed: boolean;
  voided: boolean;
  /** The worked solution, once it is the learner's: solved, shown, or a recall question missed. */
  solutionHtml: string | null;
  /** The answer last given, kept on show. */
  answer: Answer | null;
  /** Its first answer was right. */
  rightFirstTime: boolean;
  /** A recall question answered wrong: its solution is on show, and it may be tried again. */
  missedRecall: boolean;
  /** A fresh question has been served in its place, after its solution was shown. */
  freshFollows: boolean;
  /** A quick question's first answer, right: how long it took from Start. */
  timing: Timing | null;
};

/** "Right in 14 s", or over the time allowed, "Right in 31 s, over the 20 s, so it counts half". */
export function timingLine(t: Timing): string {
  const took = clockShort(Math.max(1, Math.round(t.durationMs / 1000)));
  return t.overTime
    ? `Right in ${took}, over the ${clockShort(t.seconds)}, so it counts half.`
    : `Right in ${took}.`;
}

/**
 * What a question's label says of its System: quick and timed (a choice or a
 * short answer), or slow (a long answer, with no clock). A short answer
 * served before short answers were timed keeps the pace it was served with.
 */
function paceLine(clock: { seconds: number } | null, item: PublicItem | null): string {
  if (clock) return `Quick · ${clockShort(clock.seconds)}`;
  // A long answer, as isLongAnswer in lib/assess/answers.ts says.
  if (item?.kind === "written" || item?.kind === "fitch") return "Slow · take your time";
  return "Short answer · no clock";
}

/**
 * The time left on a started quick question, counted down from the server's
 * press of Start: a reload carries on from where the clock stands. At zero
 * the question can still be answered, for half.
 */
function Countdown({ seconds, elapsedMs }: { seconds: number; elapsedMs: number }) {
  const [left, setLeft] = useState(() => Math.ceil((seconds * 1000 - elapsedMs) / 1000));
  useEffect(() => {
    const from = performance.now();
    const tick = setInterval(
      () => setLeft(Math.ceil((seconds * 1000 - elapsedMs - (performance.now() - from)) / 1000)),
      250,
    );
    return () => clearInterval(tick);
  }, [seconds, elapsedMs]);
  return (
    <p
      role="timer"
      className="font-mono text-mono-label uppercase text-fg-secondary"
      data-testid="countdown"
    >
      {left > 0 ? `${clockShort(left)} left` : "Time is up: a right answer now counts half"}
    </p>
  );
}

/**
 * Counts the time a question is on screen, so a quick question is timed from
 * when it can be read, not from when the page opened. Time spent reading the
 * lesson around it, or with the question scrolled away, does not count; a
 * question low at the foot of the screen is not yet in view.
 */
function useTimeOnScreen(ref: RefObject<HTMLElement | null>, active: boolean) {
  const time = useRef({ total: 0, since: null as number | null });
  useEffect(() => {
    const el = ref.current;
    if (!el || !active || typeof IntersectionObserver === "undefined") return;
    const t = time.current;
    const observer = new IntersectionObserver(
      ([e]) => {
        const half = e.intersectionRect.height >= (e.rootBounds?.height ?? innerHeight) / 2;
        const inView = e.intersectionRatio >= 0.5 || half;
        if (inView && t.since === null) t.since = performance.now();
        if (!inView && t.since !== null) {
          t.total += performance.now() - t.since;
          t.since = null;
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: "0px 0px -20% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (t.since !== null) {
        t.total += performance.now() - t.since;
        t.since = null;
      }
    };
  }, [ref, active]);
  return () => {
    const t = time.current;
    const ms = t.total + (t.since === null ? 0 : performance.now() - t.since);
    return ms > 0 ? Math.round(ms) : null;
  };
}

/** True once the element has come within half a screen of view; it stays true. */
function useNearScreen(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { rootMargin: "50% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, near]);
  return near;
}

/**
 * One practice question, in the flow of a lesson or a review: the answer box,
 * hints on request, the worked solution once it is solved (or after a first
 * answer, on request), and a way to ask the tutor about it. Every question
 * of a set is on the page at once, so the learner answers each one where it
 * stands, in any order.
 */
export function PracticeItem({
  instanceId,
  templateId,
  item: initialItem,
  label,
  clock,
  hintsHtml: initialHints,
  hintsTotal,
  attempts: initialAttempts,
  start,
  closed = false,
  tutor,
  headingLevel = 3,
}: {
  instanceId: string;
  /** Which question this is: shown to tests, never the answer. */
  templateId: string;
  /** Null while a quick question is covered: its prompt comes with Start. */
  item: PublicItem | null;
  /** "Question 3 of 9". */
  label: string;
  mode: "fluency" | "reasoning";
  /** A quick question's time, and how much of it had gone when the page was drawn, if started. */
  clock: { seconds: number; elapsedMs: number | null } | null;
  hintsHtml: string[];
  hintsTotal: number;
  /** Answers recorded so far. */
  attempts: number;
  start: QuestionStart;
  /** The set is over: what was left unanswered stays so. */
  closed?: boolean;
  /** The tutor is set up. */
  tutor: boolean;
  /** 3 inside a lesson, under its section headings; 2 on a page of questions alone. */
  headingLevel?: 2 | 3;
}) {
  const router = useRouter();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const frame = useRef<HTMLElement>(null);
  const [hints, setHints] = useState(initialHints);
  const [attempts, setAttempts] = useState(initialAttempts);
  // Also true when an answer could not be graded, so the solution can still be shown.
  const [attempted, setAttempted] = useState(initialAttempts > 0);
  const [solution, setSolution] = useState<string | null>(start.solutionHtml);
  const [solved, setSolved] = useState(start.solved);
  const [shown, setShown] = useState(start.revealed);
  const [fresh, setFresh] = useState(start.freshFollows);
  const [item, setItem] = useState(initialItem);
  const [elapsedAtStart, setElapsedAtStart] = useState(clock?.elapsedMs ?? null);
  const [timing, setTiming] = useState(start.timing);
  // Answered before the page was drawn: say how it went, since the result is not on show.
  const [earlier] = useState(start.solved || start.revealed || start.voided || start.missedRecall);
  const [notice, setNotice] = useState<string | null>(null);
  const [reporting, setReporting] = useState(false);
  const [report, setReport] = useState("");
  const [voided, setVoided] = useState(start.voided);
  const [pending, startTransition] = useTransition();
  const done = solved || shown || voided;
  const over = done || closed;
  // A quick question not yet started: only its label, its time and Start.
  const covered = item === null;
  const elapsed = useTimeOnScreen(frame, !over);
  const near = useNearScreen(frame);

  // The tutor talks about the question last turned to, so it needs to know how each stands.
  useEffect(() => {
    reportQuestion(instanceId, { label, finished: done, attempts });
  }, [instanceId, label, done, attempts]);
  useEffect(() => () => forgetQuestion(instanceId), [instanceId]);

  /** Finishing a question moves the page on: the count and, at the end, the summary. */
  const finished = () => startTransition(() => router.refresh());

  /** An appeal regrades the last answer, so it is not a new attempt. */
  const settle = (r: PracticeOutcome, newAttempt = true): CheckResult => {
    if (!r.ok) {
      if (r.canReveal) setAttempted(true);
      else router.refresh();
      throw new CheckRefused(r.message);
    }
    setAttempted(true);
    if (newAttempt) setAttempts((n) => n + 1);
    if (r.timing && r.result.correct) setTiming(r.timing);
    if (r.solved) {
      setSolved(true);
      setSolution(r.solutionHtml ?? "");
      finished();
    } else if (r.solutionHtml !== null && solution === null) {
      // A recall question answered wrong: its solution at once, and it counts as answered.
      setSolution(r.solutionHtml);
      finished();
    }
    return r.result;
  };

  const check = async (_id: string, answer: Answer): Promise<CheckResult> =>
    settle(await answerPracticeItem(instanceId, answer, elapsed()));

  const appeal = async (_id: string, _answer: Answer, note: string): Promise<CheckResult> =>
    settle(await appealPracticeItem(instanceId, note), false);

  const begin = () =>
    startTransition(async () => {
      const r = await startPracticeItem(instanceId);
      if (r.ok) {
        setElapsedAtStart(r.elapsedMs);
        setItem(r.item);
      } else {
        setNotice(r.message);
        router.refresh();
      }
    });

  const hint = () =>
    startTransition(async () => {
      const r = await showPracticeHint(instanceId);
      if (r.ok) setHints(r.hintsHtml);
      else setNotice(r.message);
    });

  const reveal = () =>
    startTransition(async () => {
      const r = await showPracticeSolution(instanceId);
      if (r.ok) {
        setSolution(r.solutionHtml);
        setShown(true);
        setFresh(r.fresh);
        finished();
      } else setNotice(r.message);
    });

  const sendReport = () =>
    startTransition(async () => {
      const r = await reportPracticeProblem(instanceId, report);
      if (r.ok) {
        setVoided(true);
        setReporting(false);
        finished();
      } else setNotice(r.message);
    });

  const askTutor = () => {
    activateQuestion(instanceId);
    openTutor();
  };

  return (
    <section
      ref={frame}
      id={`question-${instanceId}`}
      aria-labelledby={`${instanceId}-heading`}
      className="lesson-frame scroll-mt-20 space-y-6 border-t-accent-500"
      data-template={templateId}
      data-finished={done ? "true" : undefined}
      onFocusCapture={() => activateQuestion(instanceId)}
      onPointerDownCapture={() => activateQuestion(instanceId)}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <Heading
          id={`${instanceId}-heading`}
          tabIndex={-1}
          className="font-mono text-mono-label uppercase text-fg-faint outline-none"
        >
          {label}
        </Heading>
        <Eyebrow as="span" className="text-fg-secondary">
          {paceLine(clock, item)}
        </Eyebrow>
      </div>

      {covered && !closed ? (
        <div className="space-y-4" data-testid="covered">
          <p className="max-w-measure text-body text-fg-secondary">
            The question shows when you press Start, and its {clockWords(clock?.seconds ?? 20)}{" "}
            begin. A right answer after that still counts, for half.
          </p>
          <Button type="button" onClick={begin} disabled={pending}>
            Start
          </Button>
        </div>
      ) : null}

      {!covered && clock && elapsedAtStart !== null && attempts === 0 && !over ? (
        <Countdown seconds={clock.seconds} elapsedMs={elapsedAtStart} />
      ) : null}

      {covered ? null : (
        <AnswerBox
          item={item}
          check={check}
          appeal={appeal}
          locked={over}
          initialAnswer={start.answer}
          ready={near}
          actions={
            over ? null : (
              <>
                {hints.length < hintsTotal ? (
                  <Button type="button" variant="secondary" onClick={hint} disabled={pending}>
                    {hints.length === 0
                      ? "Hint"
                      : `Another hint (${hints.length + 1} of ${hintsTotal})`}
                  </Button>
                ) : null}
                {attempted && solution === null ? (
                  <Button type="button" variant="secondary" onClick={reveal} disabled={pending}>
                    Show solution
                  </Button>
                ) : null}
              </>
            )
          }
        />
      )}

      {timing ? (
        <p className="text-small text-fg-secondary" data-testid="timing">
          {timingLine(timing)}
        </p>
      ) : null}

      {notice ? (
        <p role="status" className="text-small text-fg-secondary">
          {notice}
        </p>
      ) : null}

      {hints.length > 0 ? (
        <ol className="space-y-3 border-t border-line pt-5" aria-label="Hints">
          {hints.map((h, i) => (
            <li
              key={i}
              className="flex flex-col gap-1 text-body text-fg-secondary sm:flex-row sm:gap-3"
            >
              <span className="shrink-0 font-mono text-mono-label uppercase text-fg-faint sm:pt-1">
                Hint {i + 1}
              </span>
              <Html html={h} className="[&_p]:m-0" />
            </li>
          ))}
        </ol>
      ) : null}

      {voided ? (
        <p
          role="status"
          className="max-w-measure border-t border-line pt-5 text-body text-fg-secondary"
          data-testid="reported"
        >
          Thank you. This question is set aside, and your answers to it no longer count.
        </p>
      ) : solution !== null ? (
        <div className="space-y-3 border-t border-accent-500 pt-5" data-testid="solution">
          <div className="flex flex-wrap items-center gap-3">
            <Eyebrow>{solved ? "Solution" : "Worked solution"}</Eyebrow>
            {earlier ? (
              <StatusTag status={solved ? "success" : "idle"}>
                {solved
                  ? start.rightFirstTime
                    ? "Right first time"
                    : "Solved"
                  : shown
                    ? "Solution shown"
                    : "Missed"}
              </StatusTag>
            ) : null}
          </div>
          {/* Important, to outrank KaTeX's unlayered display margin (see components/lesson/blocks.tsx). */}
          <Html
            html={solution}
            className="text-body text-fg [&_p]:my-2 [&>*:first-child]:mt-0! [&>*:last-child]:mb-0!"
          />
          {shown && fresh ? (
            <p className="text-body text-fg-secondary" data-testid="fresh-follows">
              A fresh question on the same idea follows, just below. The lesson is complete once it
              is right.
            </p>
          ) : !done && !closed ? (
            <p className="text-body text-fg-secondary" data-testid="missed-recall">
              A recall question needs an answer, not a right one, so this one is done. Try it again
              if you like.
            </p>
          ) : null}
        </div>
      ) : closed ? (
        <p
          className="border-t border-line pt-5 text-body text-fg-secondary"
          data-testid="unanswered"
        >
          Not answered: this practice ended before it was.
        </p>
      ) : null}

      {reporting && !over ? (
        <form
          className="space-y-3 border-t border-line pt-5"
          onSubmit={(e) => {
            e.preventDefault();
            sendReport();
          }}
        >
          <label
            htmlFor={`${instanceId}-report`}
            className="block font-mono text-mono-label uppercase text-fg-faint"
          >
            What is wrong with this question? (optional)
          </label>
          <textarea
            id={`${instanceId}-report`}
            value={report}
            onChange={(e) => setReport(e.target.value)}
            rows={2}
            maxLength={2000}
            className="block w-full resize-y rounded-app border border-line-input bg-transparent px-3 py-2.5 text-body text-fg placeholder:text-fg-disabled sm:text-small"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="secondary" disabled={pending}>
              Report and set it aside
            </Button>
            <Button type="button" variant="tertiary" onClick={() => setReporting(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {!covered && ((tutor && !voided) || (!over && !reporting)) ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {tutor && !voided ? (
            <button type="button" onClick={askTutor} className={QUIET}>
              Ask the tutor about this question
            </button>
          ) : null}
          {!over && !reporting ? (
            <button type="button" onClick={() => setReporting(true)} className={QUIET}>
              Report a problem
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

const QUIET = "text-small text-fg-faint underline-offset-4 hover:text-fg-secondary hover:underline";
