"use client";

import { useId, useState } from "react";
import { Check, Cross } from "@/components/ui/Icons";
import { HINTS, type Answer, type Marked, type PublicQuestion } from "./api";
import { WrittenAnswer } from "./WrittenAnswer";

// One question: its text, the control its kind needs, and, once marked, the verdict and the
// worked answer. Choice questions show the right option(s) after marking.

const input =
  "block h-10 w-full max-w-[420px] border border-input bg-transparent px-3 py-2.5 text-body text-ink placeholder:text-disabled disabled:text-ink-secondary sm:text-small";

export function emptyAnswer(q: PublicQuestion): Answer {
  if (q.type === "choice") return { kind: "choice", choice: null };
  if (q.type === "multi") return { kind: "multi", choices: [] };
  if (q.type === "written") return { kind: "written", text: "", photoIds: [] };
  return { kind: "value", value: "" };
}

export function answered(a: Answer | undefined | null): boolean {
  if (!a) return false;
  if (a.kind === "choice") return a.choice !== null;
  if (a.kind === "multi") return a.choices.length > 0;
  if (a.kind === "value") return a.value.trim() !== "";
  return a.text.trim() !== "" || a.photoIds.length > 0;
}

function Verdict({ marked, q }: { marked: Marked; q: PublicQuestion }) {
  if (q.type === "written") {
    if (marked.status === "pending" || marked.status === "marking") {
      return <p className="font-mono text-mono-label text-ink-secondary uppercase">Being marked</p>;
    }
    if (marked.status === "failed") {
      return <p className="font-mono text-mono-label text-warning uppercase">Not marked yet</p>;
    }
    return (
      <p className="font-mono text-mono-label text-ink uppercase">
        {marked.marks ?? 0} of {q.marks} {q.marks === 1 ? "mark" : "marks"}
      </p>
    );
  }
  return marked.right ? (
    <p className="inline-flex items-center gap-1.5 font-mono text-mono-label text-success uppercase">
      <Check size={14} /> Right{q.marks > 1 && marked.outOf ? ` · ${q.marks} marks` : ""}
    </p>
  ) : (
    <p className="inline-flex items-center gap-1.5 font-mono text-mono-label text-error uppercase">
      <Cross size={14} /> Not right
    </p>
  );
}

export function QuestionCard({
  question: q,
  number,
  answer,
  onChange,
  marked,
  disabled = false,
  from,
  photos,
}: {
  question: PublicQuestion;
  number: number;
  answer: Answer | undefined;
  onChange: (a: Answer) => void;
  marked?: Marked | null;
  disabled?: boolean;
  /** Where a review question comes from. */
  from?: string;
  /** Written exam questions: photos of working. */
  photos?: { upload: (file: Blob) => Promise<string>; url: (id: string) => string };
}) {
  const id = useId();
  const a = answer ?? emptyAnswer(q);
  const locked = disabled || Boolean(marked);
  const right = new Set(marked?.key.right ?? []);

  return (
    <section aria-labelledby={`${id}-n`} className="assess-question border-t border-hairline py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={`${id}-n`} className="font-mono text-mono-label text-ink-faint uppercase">
          Question {number}
          {q.marks > 1 ? ` · ${q.marks} marks` : ""}
          {from ? ` · ${from}` : ""}
        </h2>
        {marked ? <Verdict marked={marked} q={q} /> : null}
      </div>
      <div className="reading-body assess-prose mt-3" dangerouslySetInnerHTML={{ __html: q.html }} />

      <div className="mt-5">
        {q.type === "choice" || q.type === "multi" ? (
          <fieldset disabled={locked}>
            <legend className="sr-only">
              {q.type === "choice" ? "Choose one answer" : "Choose every answer that is right"}
            </legend>
            {q.type === "multi" ? <p className="mb-2 text-small text-ink-faint">Choose every answer that is right.</p> : null}
            <ul className="assess-options">
              {q.options.map((html, i) => {
                const chosen = a.kind === "choice" ? a.choice === i : a.kind === "multi" ? a.choices.includes(i) : false;
                const state = marked ? (right.has(i) ? "right" : chosen ? "wrong" : "") : "";
                return (
                  <li key={i}>
                    <label className="assess-option" data-chosen={chosen || undefined} data-state={state || undefined}>
                      <input
                        type={q.type === "choice" ? "radio" : "checkbox"}
                        name={`${id}-o`}
                        checked={chosen}
                        onChange={() => {
                          if (q.type === "choice") onChange({ kind: "choice", choice: i });
                          else {
                            const now = a.kind === "multi" ? a.choices : [];
                            onChange({ kind: "multi", choices: now.includes(i) ? now.filter((c) => c !== i) : [...now, i].sort() });
                          }
                        }}
                      />
                      <span className="assess-option-text" dangerouslySetInnerHTML={{ __html: html }} />
                      {state === "right" ? <span className="sr-only"> (a right answer)</span> : null}
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ) : q.type === "written" ? (
          <WrittenAnswer
            label={`Your answer to question ${number}`}
            value={a.kind === "written" ? a : { kind: "written", text: "", photoIds: [] }}
            onChange={onChange}
            disabled={locked}
            photos={photos}
          />
        ) : (
          <label className="block">
            <span className="sr-only">Your answer to question {number}</span>
            <input
              className={input}
              value={a.kind === "value" ? a.value : ""}
              onChange={(e) => onChange({ kind: "value", value: e.target.value })}
              disabled={locked}
              autoComplete="off"
              spellCheck={false}
              inputMode={q.type === "number" ? "decimal" : "text"}
            />
            <span className="mt-2 block text-small text-ink-faint">{HINTS[q.type]}</span>
          </label>
        )}
      </div>

      {marked ? <Worked marked={marked} q={q} /> : null}
    </section>
  );
}

function Worked({ marked, q }: { marked: Marked; q: PublicQuestion }) {
  const [open, setOpen] = useState(!marked.right);
  return (
    <div className="mt-6 border-l border-hairline pl-4">
      {marked.key.answers.length && !marked.right ? (
        <p className="text-small text-ink-secondary">
          {marked.key.answers.length > 1 ? "Accepted answers: " : "The answer: "}
          {marked.key.answers.map((html, i) => (
            <span key={i}>
              {i ? ", " : ""}
              <span className="text-ink" dangerouslySetInnerHTML={{ __html: html }} />
            </span>
          ))}
        </p>
      ) : null}
      {marked.reading ? (
        <div className="mt-4">
          <p className="font-mono text-mono-label text-ink-faint uppercase">What the examiner read</p>
          <div className="reading-body assess-prose assess-small mt-2" dangerouslySetInnerHTML={{ __html: marked.reading }} />
        </div>
      ) : null}
      {marked.feedback ? (
        <div className="mt-4">
          <p className="font-mono text-mono-label text-ink-faint uppercase">Examiner’s feedback</p>
          <div className="reading-body assess-prose assess-small mt-2" dangerouslySetInnerHTML={{ __html: marked.feedback }} />
        </div>
      ) : null}
      <details className="assess-details mt-4" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary className="font-mono text-mono-label text-link uppercase">
          {q.type === "written" ? "Model solution and mark scheme" : "Worked answer"}
        </summary>
        <div className="reading-body assess-prose assess-small mt-3" dangerouslySetInnerHTML={{ __html: marked.key.why }} />
        {marked.key.scheme ? (
          <>
            <p className="mt-5 font-mono text-mono-label text-ink-faint uppercase">Mark scheme</p>
            <div className="reading-body assess-prose assess-small mt-2" dangerouslySetInnerHTML={{ __html: marked.key.scheme }} />
          </>
        ) : null}
      </details>
    </div>
  );
}
