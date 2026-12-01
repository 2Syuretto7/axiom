"use client";

import { useState } from "react";
import { allSteps, write } from "@/lib/viz/expressions";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const EXPRESSIONS = [
  "2 + 3 × 4",
  "(2 + 3) × 4",
  "18 − 2 × 5 + 12 ÷ 4",
  "20 − 6 − 4",
  "8 ÷ 2 × 4",
  "3 × (10 − (2 + 5))",
];

/**
 * Work out an expression one operation at a time, by the agreed order:
 * brackets first, innermost first; then multiplication and division, left to
 * right; then addition and subtraction, left to right.
 */
export function OrderStepper() {
  const [which, setWhich] = useState(0);
  const [at, setAt] = useState(0);
  const steps = allSteps(EXPRESSIONS[which]);
  const done = at === steps.length - 1;

  return (
    <Figure
      kind="order-stepper"
      title="Order stepper"
      description={
        <>
          An expression is worked out one operation at a time, by the agreed order of operations:
          brackets first, innermost first; then multiplication and division from left to right; then
          addition and subtraction from left to right. Each step names the operation done and shows
          what is left, until a single number remains.
        </>
      }
    >
      <Choice
        label="Expression"
        value={which}
        options={EXPRESSIONS.map((e, i) => ({ value: i, label: e }))}
        onChange={(i) => {
          setWhich(i);
          setAt(0);
        }}
      />
      <ol className="mt-5 space-y-2 font-mono text-body" data-testid="steps">
        {steps.slice(0, at + 1).map((s, i) => (
          <li key={i} className="flex flex-wrap items-baseline gap-x-3 border-t border-line pt-2">
            <span className={i === at ? "text-fg" : "text-fg-secondary"}>
              {i === 0 ? "" : "= "}
              {write(s.tokens)}
            </span>
            {s.did ? <span className="text-small text-fg-faint">{s.did}</span> : null}
          </li>
        ))}
      </ol>
      <VizStatus verdict={done ? "done" : "working"}>
        {done
          ? `${EXPRESSIONS[which]} = ${write(steps[at].tokens)}.`
          : at === 0
            ? "Press Next step to do the first operation the agreement picks."
            : `Step ${at} of ${steps.length - 1}: ${steps[at].did}.`}
      </VizStatus>
      <ControlRow>
        <Control onClick={() => setAt((x) => x + 1)} disabled={done}>
          Next step
        </Control>
        <Control onClick={() => setAt(0)} disabled={at === 0}>
          Start again
        </Control>
      </ControlRow>
    </Figure>
  );
}
