"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  answerPracticeItem,
  appealPracticeItem,
  showPracticeHint,
  showPracticeSolution,
  type PracticeOutcome,
} from "@/app/actions/learn";
import { Button } from "@/components/ui/button";
import { TutorDock } from "@/components/tutor/tutor-dock";
import { Eyebrow } from "@/components/ui/eyebrow";
import type { Answer, CheckResult } from "@/lib/assess/answers";
import type { PublicItem } from "@/lib/assess/public-item";
import { AnswerBox, CheckRefused } from "./answer-box";

/** Rendered on the server by renderMarkdown, which escapes raw HTML. */
function Html({ html, className }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * One practice question: the answer box, hints on request, the worked
 * solution once it is solved (or after a first answer, on request), and the
 * way on to the next question.
 */
export function PracticeItem({
  instanceId,
  templateId,
  item,
  position,
  total,
  mode,
  seconds,
  hintsHtml: initialHints,
  hintsTotal,
  attempts: initialAttempts,
  tutor,
}: {
  instanceId: string;
  /** Which question this is: shown to tests, never the answer. */
  templateId: string;
  item: PublicItem;
  position: number;
  total: number;
  mode: "fluency" | "reasoning";
  seconds: number | null;
  hintsHtml: string[];
  hintsTotal: number;
  /** Answers recorded so far. */
  attempts: number;
  /** The tutor is set up and spending allows it. */
  tutor: boolean;
}) {
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const started = useRef<number | null>(null);
  const [hints, setHints] = useState(initialHints);
  const [attempts, setAttempts] = useState(initialAttempts);
  // Also true when an answer could not be graded, so the solution can still be shown.
  const [attempted, setAttempted] = useState(initialAttempts > 0);
  const [solution, setSolution] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const done = solution !== null;

  useEffect(() => {
    started.current = Date.now();
    if (position > 0) heading.current?.focus();
  }, [position]);

  /** An appeal regrades the last answer, so it is not a new attempt. */
  const settle = (r: PracticeOutcome, newAttempt = true): CheckResult => {
    if (!r.ok) {
      if (r.canReveal) setAttempted(true);
      else router.refresh();
      throw new CheckRefused(r.message);
    }
    setAttempted(true);
    if (newAttempt) setAttempts((n) => n + 1);
    if (r.solved) {
      setSolved(true);
      setSolution(r.solutionHtml ?? "");
    }
    return r.result;
  };

  const check = async (_id: string, answer: Answer): Promise<CheckResult> => {
    const elapsed = started.current === null ? null : Date.now() - started.current;
    return settle(await answerPracticeItem(instanceId, answer, elapsed));
  };

  const appeal = async (_id: string, _answer: Answer, note: string): Promise<CheckResult> =>
    settle(await appealPracticeItem(instanceId, note), false);

  const hint = () =>
    startTransition(async () => {
      const r = await showPracticeHint(instanceId);
      if (r.ok) setHints(r.hintsHtml);
      else setNotice(r.message);
    });

  const reveal = () =>
    startTransition(async () => {
      const r = await showPracticeSolution(instanceId);
      if (r.ok) setSolution(r.solutionHtml);
      else setNotice(r.message);
    });

  const next = () => startTransition(() => router.refresh());
  const last = position + 1 === total;

  return (
    <section
      aria-labelledby={`${instanceId}-heading`}
      className="space-y-6"
      data-template={templateId}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2
          id={`${instanceId}-heading`}
          ref={heading}
          tabIndex={-1}
          className="font-mono text-mono-label uppercase text-fg-faint outline-none"
        >
          Question {position + 1} of {total}
        </h2>
        <Eyebrow as="span" className="text-fg-secondary">
          {mode === "fluency" ? `Quick · about ${seconds ?? 30} s` : "Slow · take your time"}
        </Eyebrow>
      </div>

      <AnswerBox
        item={item}
        check={check}
        appeal={appeal}
        locked={done}
        actions={
          done ? null : (
            <>
              {hints.length < hintsTotal ? (
                <Button type="button" variant="secondary" onClick={hint} disabled={pending}>
                  {hints.length === 0
                    ? "Hint"
                    : `Another hint (${hints.length + 1} of ${hintsTotal})`}
                </Button>
              ) : null}
              {attempted ? (
                <Button type="button" variant="secondary" onClick={reveal} disabled={pending}>
                  Show solution
                </Button>
              ) : null}
            </>
          )
        }
      />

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

      {done ? (
        <div className="space-y-6 border-t border-accent-500 pt-5" data-testid="solution">
          <div>
            <Eyebrow>{solved ? "Solution" : "Worked solution"}</Eyebrow>
            <Html html={solution ?? ""} className="mt-3 text-body text-fg [&_p]:my-2" />
          </div>
          <Button type="button" onClick={next} disabled={pending}>
            {last ? "Finish" : "Next question"}
          </Button>
        </div>
      ) : null}

      {tutor ? (
        <TutorDock scope={{ kind: "question", instanceId }} finished={done} attempts={attempts} />
      ) : null}
    </section>
  );
}
