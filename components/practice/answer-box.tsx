"use client";

import dynamic from "next/dynamic";
import { useId, useState, useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { FieldLabel, Input } from "@/components/ui/input";
import { StatusTag } from "@/components/ui/status-tag";
import type { Answer, CheckResult } from "@/lib/assess/answers";
import type { ProofLine } from "@/lib/assess/logic/fitch";
import { parseFormula } from "@/lib/assess/logic/formula";
import { letters } from "@/lib/assess/logic/truth-table";
import type { PublicItem } from "@/lib/assess/public-item";
import { MathField } from "@/components/math/math-field";
import { ChoiceInput } from "./choice-input";
import { TruthTableInput } from "./truth-table-input";
import { ValidityInput, type ValidityDraft } from "./validity-input";

// The editors for written answers and proofs, and written feedback, typeset with KaTeX in the
// browser. They come in their own chunks, so a lesson whose questions do not need them yet,
// or at all, does not carry them.
const MathEditor = dynamic(
  () => import("@/components/math/math-editor").then((m) => m.MathEditor),
  {
    loading: () => <Waiting rows={8} />,
  },
);
const ProofEditor = dynamic(() => import("./proof-editor").then((m) => m.ProofEditor), {
  loading: () => <Waiting rows={4} />,
});
const WrittenFeedback = dynamic(() => import("./written-feedback").then((m) => m.WrittenFeedback));

/** Holds an editor's place, at about its size, until it is there. */
function Waiting({ rows }: { rows: number }) {
  return (
    <div
      aria-hidden="true"
      className="w-full rounded-app border border-line-input"
      style={{ minHeight: `${rows * 1.5 + 1.5}rem` }}
    />
  );
}

/** A reason the answer was not marked, worded for the learner. */
export class CheckRefused extends Error {}

type Draft =
  | { kind: "expression"; latex: string }
  | { kind: "word"; text: string }
  | { kind: "choice"; selected: number[] }
  | { kind: "truth-table"; column: Array<boolean | null> }
  | { kind: "validity"; draft: ValidityDraft }
  | { kind: "fitch"; lines: ProofLine[] }
  | { kind: "written"; text: string };

function emptyDraft(item: PublicItem): Draft {
  switch (item.kind) {
    case "expression":
      return { kind: "expression", latex: "" };
    case "word":
      return { kind: "word", text: "" };
    case "choice":
      return { kind: "choice", selected: [] };
    case "truth-table":
      return { kind: "truth-table", column: [] };
    case "validity":
      return { kind: "validity", draft: { valid: null, row: {} } };
    case "fitch":
      return {
        kind: "fitch",
        lines: [
          ...item.premises.map((p) => ({ depth: 0, formula: p, rule: "PR", cites: "" })),
          { depth: 0, formula: "", rule: "", cites: "" },
        ],
      };
    case "written":
      return { kind: "written", text: "" };
  }
}

/** The draft that shows an answer already given, so a finished question keeps it on show. */
function draftFrom(item: PublicItem, answer: Answer | null | undefined): Draft {
  if (!answer || answer.kind !== item.kind) return emptyDraft(item);
  switch (answer.kind) {
    case "expression":
      return { kind: "expression", latex: answer.latex };
    case "word":
      return { kind: "word", text: answer.text };
    case "choice":
      return { kind: "choice", selected: answer.selected };
    case "truth-table":
      return { kind: "truth-table", column: answer.column };
    case "validity":
      return { kind: "validity", draft: { valid: answer.valid, row: answer.counterexample ?? {} } };
    case "fitch":
      return { kind: "fitch", lines: answer.lines };
    case "written":
      return { kind: "written", text: answer.text };
  }
}

/** Turns a draft into an answer, or says what is still missing. */
function toAnswer(item: PublicItem, draft: Draft): Answer | string {
  switch (draft.kind) {
    case "expression":
      return draft.latex.trim() === ""
        ? "Write an answer first."
        : { kind: "expression", latex: draft.latex };
    case "word":
      return draft.text.trim() === ""
        ? "Write an answer first."
        : { kind: "word", text: draft.text };
    case "choice":
      return draft.selected.length === 0
        ? "Choose an answer first."
        : { kind: "choice", selected: draft.selected };
    case "truth-table": {
      if (item.kind !== "truth-table") return "";
      const count = 2 ** letters(parseFormula(item.formula)).length;
      const column = Array.from({ length: count }, (_, i) => draft.column[i] ?? null);
      return column.some((x) => x === null)
        ? `Fill in all ${count} rows first.`
        : { kind: "truth-table", column: column as boolean[] };
    }
    case "validity": {
      const { valid, row } = draft.draft;
      if (valid === null) return "Say whether the argument is valid first.";
      const filled = Object.fromEntries(
        Object.entries(row).filter(([, v]) => v !== null),
      ) as Record<string, boolean>;
      return { kind: "validity", valid, counterexample: valid ? undefined : filled };
    }
    case "fitch":
      return {
        kind: "fitch",
        lines: draft.lines.filter((l) => l.formula.trim() !== "" || l.rule !== ""),
      };
    case "written":
      return draft.text.trim() === ""
        ? "Write an answer first."
        : { kind: "written", text: draft.text };
  }
}

/**
 * An answer box: the input that fits the item, a Check button, and the
 * result. Marking happens on the server; the browser never sees the answer.
 */
export function AnswerBox({
  item,
  check,
  appeal,
  locked = false,
  initialAnswer,
  ready = true,
  actions,
}: {
  item: PublicItem;
  check: (itemId: string, answer: Answer) => Promise<CheckResult>;
  /** Written answers: a fresh grading of the answer last checked, with the learner's note. */
  appeal?: (itemId: string, answer: Answer, note: string) => Promise<CheckResult>;
  /** Once the item is finished: the answer stays on show, and Check goes. */
  locked?: boolean;
  /** The answer last given, when the question is shown again after it was answered. */
  initialAnswer?: Answer | null;
  /**
   * False while the question is far down a long page: a written answer or a proof waits for
   * its editor until the reader comes near.
   */
  ready?: boolean;
  /** More buttons beside Check, such as Hint. */
  actions?: ReactNode;
}) {
  const id = useId();
  const [draft, setDraft] = useState<Draft>(() => draftFrom(item, initialAnswer));
  const [result, setResult] = useState<CheckResult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  /** The answer last checked: an appeal is about this one, whatever is typed since. */
  const [checked, setChecked] = useState<Answer | null>(null);
  const resultId = `${id}-result`;
  const written = item.kind === "written";

  const edit = (next: Draft) => {
    setDraft(next);
    setNotice(null);
    if (
      result?.correct === false &&
      !result.lineIssues?.length &&
      !result.wrongRows?.length &&
      !result.rubric
    )
      setResult(null);
  };

  const refused = (e: unknown) =>
    setNotice(
      e instanceof CheckRefused
        ? e.message
        : "The answer could not be checked just now. Try again in a moment.",
    );

  const submit = () => {
    if (locked) return;
    const answer = toAnswer(item, draft);
    if (typeof answer === "string") {
      setNotice(answer);
      return;
    }
    setNotice(null);
    startTransition(async () => {
      try {
        setResult(await check(item.id, answer));
        setChecked(answer);
      } catch (e) {
        refused(e);
      }
    });
  };

  const askAgain =
    appeal && checked && !locked
      ? async (note: string) => {
          setNotice(null);
          try {
            setResult(await appeal(item.id, checked, note));
          } catch (e) {
            refused(e);
          }
        }
      : undefined;

  return (
    <form
      className="space-y-5"
      aria-describedby={resultId}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      {/* Rendered on the server by renderMarkdown, which escapes raw HTML. */}
      <div
        className="text-body text-fg [&_p]:my-2"
        data-testid="prompt"
        dangerouslySetInnerHTML={{ __html: item.promptHtml }}
      />

      {item.kind === "expression" && draft.kind === "expression" ? (
        <MathField
          id={`${id}-math`}
          label="Your answer"
          value={draft.latex}
          invalid={result?.correct === false}
          describedBy={resultId}
          onChange={(latex) => edit({ kind: "expression", latex })}
        />
      ) : null}
      {item.kind === "word" && draft.kind === "word" ? (
        <div className="space-y-2">
          <FieldLabel htmlFor={`${id}-word`}>Your answer</FieldLabel>
          <Input
            id={`${id}-word`}
            value={draft.text}
            autoComplete="off"
            spellCheck={false}
            readOnly={locked}
            aria-invalid={result?.correct === false || undefined}
            aria-describedby={resultId}
            onChange={(e) => edit({ kind: "word", text: e.target.value })}
          />
        </div>
      ) : null}
      {item.kind === "choice" && draft.kind === "choice" ? (
        <ChoiceInput
          name={`${id}-choice`}
          optionsHtml={item.optionsHtml}
          optionsLabel={item.optionsLabel}
          multiple={item.multiple}
          value={draft.selected}
          onChange={(selected) => edit({ kind: "choice", selected })}
        />
      ) : null}
      {item.kind === "truth-table" && draft.kind === "truth-table" ? (
        <TruthTableInput
          formula={item.formula}
          value={draft.column}
          wrongRows={result?.wrongRows}
          onChange={(column) => edit({ kind: "truth-table", column })}
        />
      ) : null}
      {item.kind === "validity" && draft.kind === "validity" ? (
        <ValidityInput
          premises={item.premises}
          conclusion={item.conclusion}
          value={draft.draft}
          onChange={(d) => edit({ kind: "validity", draft: d })}
        />
      ) : null}
      {item.kind === "written" && draft.kind === "written" ? (
        <div className="space-y-3">
          <p className="text-small text-fg-secondary">Marked on: {item.criteria.join(" · ")}.</p>
          {ready ? (
            <MathEditor
              id={`${id}-written`}
              label="Your answer"
              rows={8}
              value={draft.text}
              readOnly={locked}
              numbered
              describedBy={resultId}
              onChange={(text) => edit({ kind: "written", text })}
            />
          ) : (
            <Waiting rows={8} />
          )}
        </div>
      ) : null}
      {item.kind === "fitch" && draft.kind === "fitch" && !ready ? <Waiting rows={4} /> : null}
      {item.kind === "fitch" && draft.kind === "fitch" && ready ? (
        <ProofEditor
          lines={draft.lines}
          rules={item.rules}
          issues={result?.lineIssues}
          onChange={(lines) => edit({ kind: "fitch", lines })}
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        {locked ? null : (
          <Button type="submit" disabled={pending}>
            {pending ? (written ? "Grading" : "Checking") : "Check"}
          </Button>
        )}
        {actions}
        <div
          id={resultId}
          data-testid="result"
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center gap-3"
        >
          {notice ? <p className="text-small text-fg-secondary">{notice}</p> : null}
          {pending && written && !notice ? (
            <p className="text-small text-fg-secondary">Grading takes up to a minute.</p>
          ) : null}
          {result && !notice ? (
            <>
              <StatusTag status={result.correct ? "success" : "error"}>
                {result.correct ? "Correct" : "Not yet"}
              </StatusTag>
              <p className="text-small text-fg-secondary">
                {result.message.replace(/^(Correct|Not yet)\.\s*/, "")}
              </p>
            </>
          ) : null}
        </div>
      </div>

      {result?.rubric ? (
        <WrittenFeedback feedback={result.rubric} correct={result.correct} onAppeal={askAgain} />
      ) : null}
    </form>
  );
}
