"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { call } from "@/components/assess/api";
import { conversationFor } from "@/components/tutor/conversation";
import { Button } from "@/components/ui/Button";
import { Alert, Check, Cross } from "@/components/ui/Icons";
import type { SlowView } from "@/lib/review/session";

// One slow problem: untimed. The learner writes out full working and sends it to the tutor,
// typed or photographed; the tutor checks it as it checks a lesson exercise, gives hints only,
// and marks the problem solved once the working reaches the answer. Giving up ends it and shows
// the worked solution.

const HINTS = ["no hints", "a nudge", "a strategy hint", "a step hint"];

export function SlowCard({
  view: initial,
  number,
  onWork,
}: {
  view: SlowView;
  number: number;
  onWork: (view: SlowView, label: string) => void;
}) {
  const id = useId();
  const [view, setView] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const conv = conversationFor({ kind: "question", lessonId: view.lessonId, questionId: view.questionId });
  const solvedInTutor = useSyncExternalStore(conv.subscribe, () => conv.getState().solved, () => false);
  const recorded = useRef(false);
  const label = `Review problem ${number}`;

  async function finish(action: "check" | "give_up") {
    setBusy(true);
    setProblem("");
    try {
      const out = await call<{ problem: SlowView }>("/api/review/slow", { body: { id: view.id, action } });
      setView(out.problem);
    } catch (error) {
      recorded.current = false;
      setProblem(error instanceof Error ? error.message : "That could not be saved. Try again.");
    } finally {
      setBusy(false);
    }
  }

  // The tutor's check found the working right: record the problem as solved.
  useEffect(() => {
    if (view.state !== "open" || !solvedInTutor || recorded.current) return;
    recorded.current = true;
    finish("check");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solvedInTutor, view.state]);

  return (
    <section aria-labelledby={`${id}-n`} className="assess-question border-t border-hairline py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id={`${id}-n`} className="font-mono text-mono-label text-ink-faint uppercase">
          Problem {number} · {view.from}
        </h3>
        {view.state === "solved" ? (
          <p className="inline-flex items-center gap-1.5 font-mono text-mono-label text-success uppercase">
            <Check size={14} /> Solved{view.hintLevel !== null ? ` · ${HINTS[Math.min(3, view.hintLevel)]}` : ""}
          </p>
        ) : view.state === "unsolved" ? (
          <p className="inline-flex items-center gap-1.5 font-mono text-mono-label text-error uppercase">
            <Cross size={14} /> Not solved
          </p>
        ) : (
          <p className="font-mono text-mono-label text-ink-faint uppercase">Untimed</p>
        )}
      </div>
      <div className="reading-body assess-prose mt-3" dangerouslySetInnerHTML={{ __html: view.html }} />

      {view.state === "open" ? (
        <>
          <p className="mt-5 max-w-measure text-small text-ink-secondary">
            Take your time and write out your full working. Send it to the tutor, typed or as photos: it checks each line, gives
            hints only, never the answer, and marks the problem solved once your working reaches it.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button variant="primary" onClick={() => onWork(view, label)} disabled={busy}>
              Work on it with the tutor
            </Button>
            <Button variant="tertiary" onClick={() => finish("give_up")} disabled={busy}>
              Give up and see the solution
            </Button>
          </div>
        </>
      ) : null}

      {problem ? (
        <p role="alert" className="mt-4 flex gap-2 text-small text-error">
          <Alert className="mt-0.5 shrink-0" />
          {problem}
        </p>
      ) : null}

      {view.solution ? (
        <div className="mt-6 border-l border-hairline pl-4">
          <details className="assess-details" open={view.state === "unsolved"}>
            <summary className="font-mono text-mono-label text-link uppercase">Worked solution</summary>
            <div className="reading-body assess-prose assess-small mt-3" dangerouslySetInnerHTML={{ __html: view.solution }} />
          </details>
          <p className="mt-4">
            <button type="button" className="text-small text-link underline-offset-4 hover:underline" onClick={() => onWork(view, label)}>
              Talk it over with the tutor
            </button>
          </p>
        </div>
      ) : null}
    </section>
  );
}
