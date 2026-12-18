"use client";

import { useState } from "react";
import { Button, ArrowLink } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Icons";
import { forgetProgress } from "./progress";
import { call, type Answer, type Marked, type PublicQuestion, type QuestionKey } from "./api";
import { answered, QuestionCard } from "./QuestionCard";

// A unit quiz: answer every question, hand it in, and it is marked at once. Passing it
// completes the unit. It can be taken again as often as wanted; the best result stands.

type Result = { score: number; outOf: number; pass: number; passed: boolean; results: { n: string; right: boolean; key: QuestionKey }[] };

export function QuizRunner({
  course,
  unit,
  questions,
  pass,
  next,
}: {
  course: string;
  unit: string;
  questions: PublicQuestion[];
  pass: number;
  next: { href: string; title: string } | null;
}) {
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [round, setRound] = useState(0);

  const blank = questions.filter((q) => !answered(answers[q.n])).length;
  const marked = new Map(result?.results.map((r) => [r.n, { right: r.right, key: r.key } as Marked]) ?? []);

  async function submit() {
    setBusy(true);
    setProblem("");
    try {
      const r = await call<Result>("/api/assess/quiz", { body: { course, unit, responses: answers } });
      setResult(r);
      forgetProgress(course);
      requestAnimationFrame(() => document.getElementById("quiz-result")?.scrollIntoView({ block: "start" }));
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function again() {
    setAnswers({});
    setResult(null);
    setRound((r) => r + 1);
    window.scrollTo({ top: 0 });
  }

  return (
    <div>
      {result ? (
        <div id="quiz-result" className="scroll-mt-24 border-t border-hairline py-8" role="status">
          <p className="font-mono text-mono-label text-ink-faint uppercase">Your result</p>
          <p className="mt-3 text-h4">
            {result.score} of {result.outOf}
          </p>
          <p className="mt-3 max-w-measure text-ink-secondary">
            {result.passed
              ? "Passed. This unit is complete, and its questions will come back in your reviews to keep them fresh."
              : `Not yet: ${result.pass} of ${result.outOf} passes. Read the worked answers below and look back at the lessons they point to. The questions you missed come back in review tomorrow, and your plan brings the retake two days from now.`}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            {result.passed && next ? <ArrowLink href={next.href}>{next.title}</ArrowLink> : null}
            <Button variant={result.passed ? "secondary" : "primary"} onClick={again}>
              Take it again
            </Button>
          </div>
        </div>
      ) : null}

      <div key={round}>
        {questions.map((q, i) => (
          <QuestionCard
            key={q.id}
            question={q}
            number={i + 1}
            answer={answers[q.n]}
            onChange={(a) => setAnswers((all) => ({ ...all, [q.n]: a }))}
            marked={marked.get(q.n) ?? null}
          />
        ))}
      </div>

      {!result ? (
        <div className="border-t border-hairline pt-8">
          <p className="text-small text-ink-secondary">
            {blank ? `${blank} of ${questions.length} still blank. A blank answer counts as wrong.` : "Every question has an answer."} You need{" "}
            {pass} of {questions.length} right to pass.
          </p>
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
