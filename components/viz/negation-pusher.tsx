"use client";

import { useState } from "react";
import { NEGATIONS } from "@/lib/viz/logic";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A negation pushed into a sentence one rule at a time: the negation of a
 * conditional, De Morgan's laws, double negation, and the negation of an
 * inequality, until every negation sits on a letter or a simple condition.
 * Each line is equivalent to the one before.
 */
export function NegationPusher() {
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(0);
  const n = NEGATIONS[which];
  const last = n.steps.length - 1;
  const verdict = step === 0 ? "start" : step === last ? "done" : "step";

  return (
    <Figure
      kind="negation-pusher"
      title="Pushing a negation in"
      description={
        <>
          The negation of a sentence, rewritten one rule at a time. Each press applies the rule for
          the connective the outermost negation sits on: the negation of a conditional, one of De
          Morgan&apos;s laws, double negation, or the negation of an inequality. The lines so far
          are listed, each equivalent to the one before, and the status names the rule just used. It
          ends when every negation sits on a letter or a simple condition.
        </>
      }
    >
      <Choice
        label="Sentence"
        options={NEGATIONS.map((x, i) => ({ value: i, label: x.name }))}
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
          ? `The negation sits outside the whole sentence. ${last} ${last === 1 ? "step moves" : "steps move"} it in.`
          : step === last
            ? `${n.steps[step].law} Every negation now sits on a letter or a simple condition, so the sentence says plainly when the original fails.`
            : n.steps[step].law}
      </VizStatus>
    </Figure>
  );
}
