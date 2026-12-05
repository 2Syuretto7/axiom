"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Cross } from "@/components/ui/icons";
import { printFormula, parseFormula } from "@/lib/assess/logic/formula";
import { letters } from "@/lib/assess/logic/truth-table";
import { SHORT_TABLES } from "@/lib/viz/logic";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const shown = (s: string) => printFormula(parseFormula(s), "unicode");

/**
 * The short truth-table method: suppose every premise true and the
 * conclusion false, then follow what that forces, one letter at a time. A
 * clash shows that no counterexample exists, so the argument is valid; a
 * complete row with no clash is a counterexample, so it is invalid.
 */
export function ShortTable() {
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(0);
  const arg = SHORT_TABLES[which];
  const names = letters(...[...arg.premises, arg.conclusion].map((s) => parseFormula(s)));
  const done = arg.steps.slice(0, step);
  const values = new Map(done.flatMap((s) => (s.set ? [s.set] : [])));
  const lastStep = done.at(-1);
  const finished = step === arg.steps.length;
  const clash = finished && arg.steps.at(-1)!.clash === true;
  const verdict = step === 0 ? "start" : !finished ? "step" : clash ? "clash" : "counterexample";
  const row = names.map((n) => `${n} ${values.get(n) ? "true" : "false"}`).join(", ");

  return (
    <Figure
      kind="short-table"
      title="The short truth-table method"
      description={
        <>
          An argument written with letters, tested by the short method. It starts by supposing every
          premise true and the conclusion false. Each press follows one premise or the conclusion to
          the value it forces on a letter, and the letters show the values fixed so far. It ends
          with a clash, where a letter or a premise cannot take the value it must, which shows the
          argument valid; or with every letter fixed and no clash, which is a counterexample, so the
          argument is invalid.
        </>
      }
    >
      <Choice
        label="Argument"
        options={SHORT_TABLES.map((a, i) => ({ value: i, label: a.name }))}
        value={which}
        onChange={(i) => {
          setWhich(i);
          setStep(0);
        }}
      />
      <div className="mt-4 border border-line p-3 font-mono text-small" data-testid="argument">
        <ol className="list-decimal space-y-1 pl-6">
          {arg.premises.map((p) => (
            <li key={p}>{shown(p)}: true</li>
          ))}
        </ol>
        <p className="mt-2 border-t border-fg-faint pt-2">So {shown(arg.conclusion)}: false</p>
      </div>
      <ControlRow>
        <Control disabled={finished} onClick={() => setStep(step + 1)}>
          Next step
        </Control>
        <Control disabled={step === 0} onClick={() => setStep(0)}>
          Start again
        </Control>
      </ControlRow>
      <ul className="mt-4 grid grid-cols-4 gap-1.5" aria-label="The letters" data-testid="values">
        {names.map((n) => {
          const v = values.get(n);
          const clashed = clash && arg.steps.at(-1)!.on === n;
          const word = clashed
            ? "needs both values"
            : v === undefined
              ? "not yet fixed"
              : v
                ? "true"
                : "false";
          return (
            <li
              key={n}
              data-letter={n}
              data-value={clashed ? "clash" : v === undefined ? "unset" : v ? "T" : "F"}
              aria-label={`${n}: ${word}`}
              className={cn(
                "flex h-11 items-center justify-between gap-1 border px-2 font-mono text-small",
                clashed
                  ? "border-warning text-warning"
                  : v === undefined
                    ? "border-line text-fg-faint"
                    : "border-fg-faint text-fg",
              )}
            >
              <span>{n}</span>
              <span aria-hidden="true" className="inline-flex items-center gap-1">
                {clashed ? (
                  <>
                    <Cross />
                    T, F
                  </>
                ) : v === undefined ? (
                  "?"
                ) : v ? (
                  "T"
                ) : (
                  "F"
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <VizStatus verdict={verdict}>
        {step === 0
          ? "Suppose every premise is true and the conclusion is false, and see what that forces."
          : !finished
            ? lastStep!.text
            : clash
              ? `${lastStep!.text} Every value was forced, so no row has every premise true and the conclusion false: the argument is valid.`
              : `${lastStep!.text} Every letter is fixed and nothing clashes, so the row with ${row} is a counterexample: the argument is invalid.`}
      </VizStatus>
    </Figure>
  );
}
