"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Icons";
import { call, type Answer, type Marked, type PublicQuestion, type QuestionKey } from "./api";
import { answered, QuestionCard } from "./QuestionCard";

// Spaced review: questions from units already complete come back after 1, 2, 4, 8, 16, 32 and
// 64 days while they keep being answered rightly; a wrong answer brings one back tomorrow.

type Due = PublicQuestion & { from: string; box: number };
type Today = { dueCount: number; inReview: number; nextDue: string | null; questions: Due[] };
type Result = { score: number; outOf: number; results: { id: string; right: boolean; key: QuestionKey; dueAt: string }[] };

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

export function ReviewRunner() {
  const [today, setToday] = useState<Today | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const load = useCallback(async () => {
    setProblem("");
    try {
      setToday(await call<Today>("/api/assess/review"));
      setAnswers({});
      setResult(null);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Your reviews could not be loaded.");
    }
  }, []);

  useEffect(() => {
    // Loading the day's review once on arrival is the point of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function submit() {
    if (!today) return;
    setBusy(true);
    setProblem("");
    try {
      const responses = Object.fromEntries(today.questions.map((q) => [q.id, answers[q.id] ?? null]));
      setResult(await call<Result>("/api/assess/review", { body: { responses } }));
      window.scrollTo({ top: 0 });
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Your answers could not be marked. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!today) {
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

  if (!today.questions.length) {
    return (
      <div className="max-w-measure border-t border-hairline pt-8">
        <p className="text-h5 text-ink">{today.inReview ? "Nothing is due today." : "Nothing to review yet."}</p>
        <p className="mt-2 text-ink-secondary">
          {today.inReview
            ? `${today.inReview} questions are in review.${today.nextDue ? ` The next comes back on ${day(today.nextDue)}.` : ""}`
            : "Pass a unit quiz and its questions start coming back here, spaced further apart each time you get them right."}
        </p>
        {!today.inReview ? (
          <p className="mt-4">
            <Link href="/map" className="text-link underline-offset-4 hover:underline">
              Find a unit on the Map
            </Link>
          </p>
        ) : null}
      </div>
    );
  }

  const marked = new Map(result?.results.map((r) => [r.id, { right: r.right, key: r.key } as Marked]) ?? []);
  const blank = today.questions.filter((q) => !answered(answers[q.id])).length;
  const more = today.dueCount - today.questions.length;

  return (
    <div>
      {result ? (
        <div className="border-t border-hairline py-8" role="status">
          <p className="font-mono text-mono-label text-ink-faint uppercase">Today’s review</p>
          <p className="mt-3 text-h4">
            {result.score} of {result.outOf}
          </p>
          <p className="mt-3 max-w-measure text-ink-secondary">
            Right answers come back later each time; the ones you missed come back tomorrow.
            {more > 0 ? ` ${more} more ${more === 1 ? "is" : "are"} due.` : ""}
          </p>
          {more > 0 ? (
            <div className="mt-6">
              <Button variant="primary" onClick={load}>
                Review more
              </Button>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="max-w-measure text-ink-secondary">
          {today.questions.length} {today.questions.length === 1 ? "question" : "questions"} from units you have completed
          {more > 0 ? `, with ${more} more due after these` : ""}.
        </p>
      )}

      {today.questions.map((q, i) => (
        <QuestionCard
          key={q.id}
          question={q}
          number={i + 1}
          from={q.from}
          answer={answers[q.id]}
          onChange={(a) => setAnswers((all) => ({ ...all, [q.id]: a }))}
          marked={marked.get(q.id) ?? null}
        />
      ))}

      {!result ? (
        <div className="border-t border-hairline pt-8">
          {blank ? <p className="text-small text-ink-secondary">{blank} still blank. A blank answer counts as wrong.</p> : null}
          <div className="mt-5">
            <Button variant="primary" onClick={submit} disabled={busy}>
              {busy ? "Marking…" : "Hand in and mark"}
            </Button>
          </div>
          {problem ? (
            <p role="alert" className="mt-4 flex gap-2 text-small text-error">
              <Alert className="mt-0.5 shrink-0" />
              {problem}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
