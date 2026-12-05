"use client";

import { useState } from "react";
import { bracketed, move, signed, type Operation } from "@/lib/viz/integers";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";
import { IntegerLine } from "./integer-line";

/**
 * Adding as a move along the line: right for a positive number, left for a
 * negative one. Subtracting is drawn as what it is, adding the opposite, so
 * subtracting a negative number moves right.
 */
export function IntegerHops({ first = -3, second = -4 }: { first?: number; second?: number }) {
  const [a, setA] = useState(first);
  const [b, setB] = useState(second);
  const [op, setOp] = useState<Operation>("subtract");
  const { by, steps, result } = move(a, b, op);
  const sign = result > 0 ? "positive" : result < 0 ? "negative" : "zero";
  const written = `${signed(a)} ${op === "add" ? "+" : "−"} ${bracketed(b)}`;
  const direction =
    by === 0
      ? "no steps"
      : `${Math.abs(by)} ${Math.abs(by) === 1 ? "step" : "steps"} ${by > 0 ? "right" : "left"}`;

  return (
    <Figure
      kind="integer-hops"
      title="Integer hops"
      description={
        <>
          An integer number line from −12 to 12. Start at the first number. Adding a positive number
          hops right and adding a negative number hops left, one arc for each step. Subtracting a
          number is drawn as adding its opposite, so subtracting a negative number hops right. Where
          the hops end is the answer.
        </>
      }
    >
      <ControlRow>
        <Stepper label="First number" value={a} min={-6} max={6} onChange={setA} />
        <Stepper label="Second number" value={b} min={-6} max={6} onChange={setB} />
      </ControlRow>
      <div className="mt-4">
        <Choice
          label="Operation"
          value={op}
          options={[
            { value: "add", label: "Add" },
            { value: "subtract", label: "Subtract" },
          ]}
          onChange={setOp}
        />
      </div>
      <div className="mt-5">
        <IntegerLine
          min={-12}
          max={12}
          hops={steps}
          points={a === result ? [a] : [a, result]}
          label={`Start at ${signed(a)} and take ${direction}, ending at ${signed(result)}.`}
        />
      </div>
      <VizStatus verdict={`${op}-${sign}`}>
        {op === "subtract" ? (
          <>
            Subtracting {signed(b)} is adding its opposite, {signed(-b)}:{" "}
            <span className="whitespace-nowrap font-mono">
              {written} = {signed(a)} + {bracketed(-b)} = {signed(result)}
            </span>
            . From {signed(a)}, that is {direction}.
          </>
        ) : (
          <>
            <span className="whitespace-nowrap font-mono">
              {written} = {signed(result)}
            </span>
            . From {signed(a)}, adding {signed(b)} is {direction}.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
