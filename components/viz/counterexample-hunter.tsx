"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { CLAIMS } from "@/lib/viz/claims";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const UP_TO = 100;

/**
 * Test a general claim on the numbers 1 to 100, one at a time or all at
 * once. A single number that fails refutes the claim. A claim that survives
 * all hundred has been tested, not proved.
 */
export function CounterexampleHunter() {
  const [which, setWhich] = useState(0);
  const [tested, setTested] = useState(0);
  const claim = CLAIMS[which];
  const fail = Array.from({ length: tested }, (_, i) => i + 1).find((n) => !claim.holds(n)) ?? null;

  const choose = (i: number) => {
    setWhich(i);
    setTested(0);
  };
  const testNext = () => setTested((t) => Math.min(UP_TO, t + 1));
  const testAll = () => {
    let n = tested;
    while (n < UP_TO) {
      n++;
      if (!claim.holds(n)) break;
    }
    setTested(n);
  };
  const stopped = fail !== null || tested === UP_TO;

  return (
    <Figure
      kind="counterexample-hunter"
      title="Counterexample hunter"
      description={
        <>
          A claim about every whole number, and a grid of the numbers 1 to 100. Testing a number
          marks it as holding or failing. The hunt stops at the first number that fails, because one
          counterexample refutes the claim. If all hundred hold, the claim has been tested on a
          hundred cases, which is evidence but not proof.
        </>
      }
    >
      <Choice
        label="Claim"
        value={which}
        options={CLAIMS.map((c, i) => ({ value: i, label: String.fromCharCode(65 + i) }))}
        onChange={choose}
      />
      <p className="mt-3 text-body text-fg" data-testid="claim">
        Claim {String.fromCharCode(65 + which)}: {claim.text}
      </p>
      <div aria-hidden="true" className="mt-4 grid grid-cols-10 gap-0.5" data-testid="hundred">
        {Array.from({ length: UP_TO }, (_, i) => {
          const n = i + 1;
          const done = n <= tested;
          const bad = done && !claim.holds(n);
          return (
            <span
              key={n}
              data-n={n}
              data-state={bad ? "fails" : done ? "holds" : "untested"}
              className={cn(
                "flex aspect-square items-center justify-center border font-mono text-[0.6875rem] tabular-nums",
                bad
                  ? "border-2 border-warning font-medium text-warning"
                  : done
                    ? "border-success bg-success-fill text-fg"
                    : "border-line text-fg-faint",
              )}
            >
              {n}
            </span>
          );
        })}
      </div>
      <VizStatus verdict={fail !== null ? "refuted" : tested === UP_TO ? "survived" : "testing"}>
        {fail !== null ? (
          <>
            {fail} fails: {claim.show(fail)}. One counterexample is enough. The claim is false.
          </>
        ) : tested === UP_TO ? (
          <>
            It holds for every number from 1 to 100. That is evidence, not proof: claim B also held
            for every number up to 39.
          </>
        ) : tested === 0 ? (
          <>Nothing tested yet.</>
        ) : (
          <>
            {tested}: {claim.show(tested)}. It holds for 1 to {tested} so far.
          </>
        )}
      </VizStatus>
      <ControlRow>
        <Control disabled={stopped} onClick={testNext}>
          Test the next number
        </Control>
        <Control disabled={stopped} onClick={testAll}>
          Test up to 100
        </Control>
        <Control disabled={tested === 0} onClick={() => setTested(0)}>
          Start again
        </Control>
      </ControlRow>
    </Figure>
  );
}
