"use client";

import { useState } from "react";
import { hops, landing, signed } from "@/lib/viz/integers";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";
import { IntegerLine } from "./integer-line";

/**
 * The number line in reverse from Foundations 1, now with somewhere to
 * land: hop back from the first number as many times as the second, and if
 * the hops pass zero they carry on to the negative numbers.
 */
export function BelowZero({ start = 3, back = 5 }: { start?: number; back?: number }) {
  const [a, setA] = useState(start);
  const [b, setB] = useState(back);
  const steps = hops(a, -b);
  const end = landing(a, steps);
  const verdict = end < 0 ? "below-zero" : end === 0 ? "zero" : "above-zero";

  return (
    <Figure
      kind="below-zero"
      title="Below zero"
      description={
        <>
          An integer number line from −12 to 12. A dot marks where you start, and each arc is one
          hop back. Hop back from the first number as many times as the second: where you land is
          the difference. Among the whole numbers the hops ran out of room at 0; among the integers
          they carry on to the left, so every subtraction lands somewhere, and the landing point
          added to the second number takes you back to the first.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Start at" value={a} min={0} max={10} onChange={setA} />
        <Stepper label="Hop back" value={b} min={0} max={12} onChange={setB} />
      </ControlRow>
      <div className="mt-5">
        <IntegerLine
          min={-12}
          max={12}
          hops={steps}
          points={a === end ? [a] : [a, end]}
          label={`Start at ${signed(a)} and hop back ${b} times, landing on ${signed(end)}.`}
        />
      </div>
      <VizStatus verdict={verdict}>
        Start at {a}, hop back {b} {b === 1 ? "time" : "times"}, and you land on {signed(end)}
        {end < 0
          ? `, ${-end} ${end === -1 ? "step" : "steps"} below zero`
          : end === 0
            ? ", exactly at zero"
            : ""}
        . So{" "}
        <span className="whitespace-nowrap font-mono">
          {a} − {b} = {signed(end)}
        </span>
        , and{" "}
        <span className="whitespace-nowrap font-mono">
          {signed(end)} + {b} = {a}
        </span>{" "}
        takes you back.
      </VizStatus>
    </Figure>
  );
}
