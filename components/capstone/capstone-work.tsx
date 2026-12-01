"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  regradeCapstone,
  reviseCapstone,
  saveCapstoneDraft,
  submitCapstone,
} from "@/app/actions/capstone";
import { MathEditor } from "@/components/math/math-editor";
import { WrittenFeedback } from "@/components/practice/written-feedback";
import { TutorDock } from "@/components/tutor/tutor-dock";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/form-message";
import { StatusTag } from "@/components/ui/status-tag";
import { TextLink } from "@/components/ui/text-link";
import { numberLines, type RubricFeedback } from "@/lib/assess/rubric";
import type { CapstoneStatus } from "@/lib/capstone/store";
import { renderInline } from "@/lib/math/markdown";

export type PartView = {
  id: string;
  n: number;
  title: string;
  /** Rendered on the server by renderMarkdown, which escapes raw HTML. */
  promptHtml: string;
  criteria: Array<{ id: string; label: string; describes: string }>;
};

export type ResultView = {
  draft: number;
  passed: boolean;
  score: number;
  parts: Array<{
    id: string;
    feedback: (RubricFeedback & { summary: string }) | null;
    correct: boolean;
  }>;
};

/** How long typing pauses before the draft is saved. */
const SAVE_AFTER_MS = 1200;
/** How often the page looks for the grade while grading runs. */
const POLL_MS = 8000;

const PROMPT =
  "text-body text-fg [&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-4 [&_blockquote]:text-fg-secondary [&_li]:my-1.5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_strong]:font-medium";

const percent = (x: number) => `${Math.round(x * 100)} per cent`;

function time(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

/** A submitted answer, numbered as the grader sees it. */
function Lines({ text }: { text: string }) {
  const lines = numberLines(text);
  if (lines.length === 0) return <p className="text-small text-fg-faint">Nothing written.</p>;
  return (
    <ol className="space-y-1">
      {lines.map((line, i) => (
        <li key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 py-1 pl-2.5">
          <span className="pt-0.5 font-mono text-small text-fg-faint">{i + 1}</span>
          <span
            className="min-w-0 break-words text-body text-fg"
            // renderInline escapes raw HTML and runs KaTeX without trust.
            dangerouslySetInnerHTML={{ __html: renderInline(line) }}
          />
        </li>
      ))}
    </ol>
  );
}

function Rubric({ part }: { part: PartView }) {
  return (
    <details className="group border-y border-line" data-testid="part-rubric">
      <summary className="flex min-h-10 cursor-pointer items-center py-2 text-small text-fg-secondary hover:text-fg">
        Marked on: {part.criteria.map((c) => c.label).join(" · ")}
      </summary>
      <dl className="divide-y divide-line border-t border-line">
        {part.criteria.map((c) => (
          <div key={c.id} className="grid gap-1 py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
            <dt className="text-small font-medium text-fg">{c.label}</dt>
            <dd className="text-small text-fg-secondary">{c.describes}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

/**
 * The capstone itself: the parts with their rubrics, an editor for each
 * while writing, saved as the learner types; then the grade, part by part,
 * and the way on: revise, wait for a fresh round, or the portfolio.
 */
export function CapstoneWork({
  capstoneId,
  parts,
  status,
  answers: initial,
  submissionsLeft,
  submittedThisRound,
  restUntil,
  error,
  result,
  tutor,
}: {
  capstoneId: string;
  parts: PartView[];
  status: CapstoneStatus;
  answers: Record<string, string>;
  submissionsLeft: number;
  submittedThisRound: number;
  /** When a fresh round opens, in words, in the learner's time zone. */
  restUntil: string | null;
  error: string | null;
  result: ResultView | null;
  tutor: boolean;
}) {
  const router = useRouter();
  const id = useId();
  const writing = status === "new" || status === "writing";
  const [answers, setAnswers] = useState(initial);
  const [saved, setSaved] = useState<{ state: "idle" | "saving" | "saved"; at?: string }>({
    state: "idle",
  });
  const [problem, setProblem] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [active, setActive] = useState(parts[0]?.id ?? "");
  const dirty = useRef(false);
  const latest = useRef(answers);
  useEffect(() => {
    latest.current = answers;
  }, [answers]);

  const save = useCallback(async () => {
    if (!dirty.current) return true;
    dirty.current = false;
    setSaved({ state: "saving" });
    try {
      const r = await saveCapstoneDraft(capstoneId, latest.current);
      if (!r.ok) {
        setProblem(r.message);
        setSaved({ state: "idle" });
        return false;
      }
      setProblem(null);
      setSaved({ state: "saved", at: r.savedAt });
      return true;
    } catch {
      dirty.current = true;
      setSaved({ state: "idle" });
      setProblem(
        "Your latest changes could not be saved. Check your connection; saving retries as you type.",
      );
      return false;
    }
  }, [capstoneId]);

  // Save a moment after typing stops.
  useEffect(() => {
    if (!writing || !dirty.current) return;
    const t = setTimeout(save, SAVE_AFTER_MS);
    return () => clearTimeout(t);
  }, [answers, writing, save]);

  // Save before the page is hidden or closed.
  useEffect(() => {
    if (!writing) return;
    const onHide = () => {
      if (document.visibilityState === "hidden") void save();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [writing, save]);

  // While grading runs, look for the grade now and then.
  useEffect(() => {
    if (status !== "grading") return;
    const t = setInterval(() => router.refresh(), POLL_MS);
    return () => clearInterval(t);
  }, [status, router]);

  const act = async (run: () => Promise<{ ok: boolean; message?: string }>) => {
    setPending(true);
    setProblem(null);
    try {
      const r = await run();
      if (!r.ok) setProblem(r.message ?? "That did not work. Try again.");
      else router.refresh();
    } catch {
      setProblem("That did not reach Axiom. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  };

  const empty = parts.filter((p) => (answers[p.id] ?? "").trim() === "");
  const showResult = result && (status === "revise" || status === "resting" || status === "passed");
  const activePart = parts.find((p) => p.id === active);

  return (
    <div className="space-y-12">
      <section
        aria-labelledby={`${id}-status`}
        className="space-y-4 border-t border-line pt-8"
        data-testid="capstone-status"
      >
        <h2 id={`${id}-status`} className="sr-only">
          Where you are
        </h2>
        {writing ? (
          <p className="max-w-measure text-body text-fg-secondary">
            {submittedThisRound === 0
              ? `Write each part below. Your answers save as you write. You may submit up to ${submissionsLeft} times in this round.`
              : `Revision ${submittedThisRound} of 2. Your answers from last time are here to improve, and save as you write.`}
          </p>
        ) : null}
        {status === "grading" ? (
          <div className="space-y-2" role="status">
            <StatusTag status="idle">Grading</StatusTag>
            <p className="max-w-measure text-body text-fg-secondary">
              Each part is being graded against its rubric. It takes a few minutes and runs on its
              own, so you can leave this page: the result is shown here when it is ready.
            </p>
          </div>
        ) : null}
        {status === "stalled" ? (
          <div className="space-y-3" role="status">
            <StatusTag status="warning">Grading paused</StatusTag>
            <p className="max-w-measure text-body text-fg-secondary">
              {error ??
                "Grading stopped before it finished. Your answers are kept, and any part already graded keeps its grade."}
            </p>
            <Button
              type="button"
              disabled={pending}
              onClick={() => act(() => regradeCapstone(capstoneId))}
            >
              {pending ? "Starting" : "Start the grading again"}
            </Button>
          </div>
        ) : null}
        {showResult ? (
          <div className="space-y-3" role="status" data-testid="capstone-verdict">
            <StatusTag status={result.passed ? "success" : "warning"}>
              {result.passed ? "Passed" : "Not yet passed"}
            </StatusTag>
            <p className="max-w-measure text-body text-fg">
              {result.passed
                ? `Passed with ${percent(result.score)}. Every criterion is met, and the work is in your portfolio.`
                : `${percent(result.score)} overall. To pass, every criterion needs at least 1 of 2, no line may fail, and the total must reach 75 per cent.`}
            </p>
            {result.passed ? <TextLink href="/portfolio">Open your portfolio</TextLink> : null}
            {status === "revise" ? (
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  type="button"
                  disabled={pending}
                  onClick={() => act(() => reviseCapstone(capstoneId))}
                >
                  {submittedThisRound === 0 ? "Start a fresh round" : "Revise"}
                </Button>
                <p className="text-small text-fg-secondary">
                  {submittedThisRound === 0
                    ? "Your last answers carry over, to improve with what you now know."
                    : `${submissionsLeft} ${submissionsLeft === 1 ? "submission" : "submissions"} left in this round.`}
                </p>
              </div>
            ) : null}
            {status === "resting" && restUntil ? (
              <p className="max-w-measure text-body text-fg-secondary" data-testid="capstone-rest">
                This round is used up. A fresh round opens on {restUntil}. Meanwhile, Learn brings
                back the ideas behind the criteria that fell short.
              </p>
            ) : null}
          </div>
        ) : null}
        <FormError>{problem}</FormError>
      </section>

      {parts.map((part) => {
        const graded = showResult ? result.parts.find((r) => r.id === part.id) : undefined;
        return (
          <section
            key={part.id}
            aria-labelledby={`${id}-${part.id}`}
            className="space-y-5 border-t border-line pt-8"
            data-testid={`part-${part.id}`}
            onFocus={() => setActive(part.id)}
          >
            <p className="font-mono text-mono-label uppercase text-fg-faint">
              Part {part.n} of {parts.length}
            </p>
            <h2 id={`${id}-${part.id}`} className="text-section-title">
              {part.title}
            </h2>
            <div className={PROMPT} dangerouslySetInnerHTML={{ __html: part.promptHtml }} />
            <Rubric part={part} />
            {writing ? (
              <MathEditor
                id={`${id}-${part.id}-answer`}
                label={`Your answer to part ${part.n}`}
                rows={10}
                numbered
                value={answers[part.id] ?? ""}
                onChange={(text) => {
                  dirty.current = true;
                  setAnswers((a) => ({ ...a, [part.id]: text }));
                }}
              />
            ) : graded?.feedback ? (
              <div className="space-y-3">
                <p className="text-body text-fg-secondary">{graded.feedback.summary}</p>
                <WrittenFeedback feedback={graded.feedback} correct={graded.correct} />
              </div>
            ) : (
              <div className="space-y-2">
                <h3 className="font-mono text-mono-label uppercase text-fg-faint">Your answer</h3>
                <Lines text={answers[part.id] ?? ""} />
              </div>
            )}
          </section>
        );
      })}

      {writing ? (
        <section className="space-y-4 border-t border-line pt-8" aria-label="Submit">
          <p className="text-small text-fg-secondary" role="status" data-testid="save-state">
            {saved.state === "saving"
              ? "Saving…"
              : saved.state === "saved" && saved.at
                ? `Saved at ${time(saved.at)}.`
                : "Your answers save as you write."}
          </p>
          {confirming ? (
            <div className="space-y-3">
              <p className="max-w-measure text-body text-fg">
                Submit now? Grading begins at once, and this is submission {submittedThisRound + 1}{" "}
                of 3 in this round.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    act(async () => {
                      const r = await submitCapstone(capstoneId, latest.current);
                      if (r.ok) dirty.current = false;
                      return r;
                    })
                  }
                >
                  {pending ? "Submitting" : "Submit for grading"}
                </Button>
                <Button type="button" variant="tertiary" onClick={() => setConfirming(false)}>
                  Keep writing
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <Button
                type="button"
                variant="secondary"
                disabled={empty.length > 0}
                onClick={() => setConfirming(true)}
              >
                Submit
              </Button>
              {empty.length > 0 ? (
                <p className="text-small text-fg-secondary">
                  Write an answer for every part to submit. Still empty:{" "}
                  {empty.map((p) => `part ${p.n}`).join(", ")}.
                </p>
              ) : null}
            </div>
          )}
        </section>
      ) : null}

      {writing && tutor && activePart ? (
        <TutorDock
          scope={{ kind: "capstone", capstoneId, partId: activePart.id }}
          partTitle={`part ${activePart.n}, ${activePart.title}`}
        />
      ) : null}
    </div>
  );
}
