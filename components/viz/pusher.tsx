"use client";

import { useState, type ReactNode } from "react";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

export type PushedLine = { text: string; law?: string };

/**
 * A negation pushed in one rule at a time, shared by the figure for the
 * connectives and the one for quantifiers. Each press adds a line, each
 * equivalent to the one before, and the status names the rule just used.
 */
export function Pusher({
  kind,
  title,
  description,
  items,
  start,
  done,
}: {
  kind: string;
  title: string;
  description: ReactNode;
  items: Array<{ name: string; steps: PushedLine[] }>;
  /** Said before the first step: where the negation sits. */
  start: string;
  /** Said after the last step's law: what the final line now shows. */
  done: string;
}) {
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(0);
  const n = items[which];
  const last = n.steps.length - 1;
  const verdict = step === 0 ? "start" : step === last ? "done" : "step";

  return (
    <Figure kind={kind} title={title} description={description}>
      <Choice
        label="Sentence"
        options={items.map((x, i) => ({ value: i, label: x.name }))}
        value={which}
        onChange={(i) => {
          setWhich(i);
          setStep(0);
        }}
      />
      <ControlRow>
        <Control disabled={step >= last} onClick={() => setStep(step + 1)}>
          Next step
        </Control>
        <Control disabled={step === 0} onClick={() => setStep(0)}>
          Start again
        </Control>
      </ControlRow>
      <ol
        className="mt-4 space-y-2 border border-line p-3 font-mono text-small"
        data-testid="lines"
      >
        {n.steps.slice(0, step + 1).map((s, i) => (
          <li
            key={s.text}
            data-line={i + 1}
            className={i === step ? "text-fg" : "text-fg-secondary"}
          >
            {i === 0 ? "" : "≡ "}
            {s.text}
          </li>
        ))}
      </ol>
      <VizStatus verdict={verdict}>
        {step === 0
          ? `${start} ${last} ${last === 1 ? "step moves" : "steps move"} it in.`
          : step === last
            ? `${n.steps[step].law} ${done}`
            : n.steps[step].law}
      </VizStatus>
    </Figure>
  );
}
