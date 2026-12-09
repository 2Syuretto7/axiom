"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/icons";
import { StatusTag } from "@/components/ui/status-tag";
import type { RubricFeedback } from "@/lib/assess/rubric";
import { renderInline } from "@/lib/math/markdown";
import { cn } from "@/lib/cn";

/**
 * A graded written answer: the answer line by line with the first failing
 * line marked, the rubric's marks with a reason each, and the way to ask for
 * a fresh grading.
 */
export function WrittenFeedback({
  feedback,
  correct,
  onAppeal,
}: {
  feedback: RubricFeedback;
  correct: boolean;
  /** Present when a fresh grading may be asked for. Resolves once it is back. */
  onAppeal?: (note: string) => Promise<void>;
}) {
  const id = useId();
  const [appealing, setAppealing] = useState(false);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const failing = feedback.failure;

  return (
    <div className="space-y-6 border-t border-line pt-5" data-testid="written-feedback">
      {feedback.appeal === "raised" ? (
        <p className="text-small text-fg-secondary">
          A fresh grading, made more carefully, raised your mark. This is the mark that counts.
        </p>
      ) : null}
      {feedback.appeal === "upheld" ? (
        <p className="text-small text-fg-secondary" data-testid="appeal-upheld">
          A fresh grading, made more carefully, agreed with the first, so the mark stands.
        </p>
      ) : null}
      {feedback.flagged ? (
        <p className="flex items-start gap-1.5 text-small text-warning">
          <Alert className="mt-0.5 shrink-0" />
          <span>
            Two independent gradings disagreed, so this shows the lower one. If you think your
            answer is right, ask for a fresh grading.
          </span>
        </p>
      ) : null}

      <section aria-labelledby={`${id}-lines`} className="space-y-3">
        <h3 id={`${id}-lines`} className="font-mono text-mono-label uppercase text-fg-faint">
          Your answer, line by line
        </h3>
        <ol className="space-y-1">
          {feedback.lines.map((line, i) => {
            const n = i + 1;
            const fails = failing?.line === n;
            return (
              <li
                key={n}
                data-testid={fails ? "failing-line" : undefined}
                aria-describedby={fails ? `${id}-why` : undefined}
                className={cn(
                  "grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 py-1.5 text-body",
                  fails ? "border-l-2 border-error pl-2" : "pl-2.5",
                )}
              >
                <span className="pt-0.5 font-mono text-small text-fg-faint">{n}</span>
                <span
                  className="min-w-0 break-words text-fg"
                  // renderMarkdown escapes raw HTML and runs KaTeX without trust.
                  dangerouslySetInnerHTML={{ __html: renderInline(line) }}
                />
                {fails ? (
                  <div id={`${id}-why`} className="col-start-2 mt-2 space-y-1.5">
                    <StatusTag status="error">{failing.label}</StatusTag>
                    <p className="text-small text-fg-secondary">{failing.why}</p>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
        {!failing && !correct ? (
          <p className="text-small text-fg-secondary">
            No single line fails, but the rubric below shows what is still missing.
          </p>
        ) : null}
      </section>

      <section aria-labelledby={`${id}-rubric`} className="space-y-3">
        <h3 id={`${id}-rubric`} className="font-mono text-mono-label uppercase text-fg-faint">
          Marked against the rubric
        </h3>
        {/* No rule below: what follows (the solution, the next part of a capstone) brings its own. */}
        <dl className="divide-y divide-line border-t border-line" data-testid="criteria">
          {feedback.criteria.map((c) => (
            <div key={c.id} className="grid gap-1 py-3 sm:grid-cols-[12rem_4rem_minmax(0,1fr)]">
              <dt className="text-small font-medium text-fg">{c.label}</dt>
              <dd className="font-mono text-small text-fg-secondary">
                <span className="sr-only">Score: </span>
                {c.score} of 2
              </dd>
              <dd className="text-small text-fg-secondary">{c.reason}</dd>
            </div>
          ))}
        </dl>
      </section>

      {onAppeal && feedback.appealable && !correct ? (
        <div className="space-y-3">
          {appealing ? (
            <>
              <label htmlFor={`${id}-note`} className="block text-small text-fg">
                What did the grader miss? Optional, and a sentence is plenty.
              </label>
              <textarea
                id={`${id}-note`}
                rows={3}
                maxLength={1000}
                value={note}
                onChange={(e) => setNote(e.currentTarget.value)}
                className="block w-full max-w-measure-md resize-y rounded-app border border-line-input bg-transparent px-3 py-2.5 text-small text-fg"
              />
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  type="button"
                  disabled={pending}
                  onClick={async () => {
                    setPending(true);
                    try {
                      await onAppeal(note);
                    } finally {
                      setPending(false);
                    }
                  }}
                >
                  {pending ? "Grading again" : "Ask for a fresh grading"}
                </Button>
                {pending ? (
                  <p className="text-small text-fg-secondary">
                    A more careful grading takes a minute or two.
                  </p>
                ) : (
                  <Button type="button" variant="tertiary" onClick={() => setAppealing(false)}>
                    Cancel
                  </Button>
                )}
              </div>
            </>
          ) : (
            <Button type="button" variant="secondary" onClick={() => setAppealing(true)}>
              I think this is right
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
