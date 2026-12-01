"use client";

import { useState } from "react";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";
import { NumberLine } from "./number-line";
import { unitHops } from "./number-line-jumps";

const MAX = 12;

/**
 * Subtraction as hopping backwards: start at the first number and hop back
 * one at a time, as many hops as the second number. If the second is bigger,
 * the hops reach 0 with some still to make, and there is no whole number left
 * for them to land on.
 */
export function NumberLineReverse({ start = 7, back = 3 }: { start?: number; back?: number }) {
  const [a, setA] = useState(start);
  const [b, setB] = useState(back);
  const hops = unitHops(a, b, -1);
  const runsOut = b > a;
  const short = b - a;

  return (
    <Figure
      kind="number-line-reverse"
      title="The number line in reverse"
      description={
        <>
          A number line from 0 to 12. A dot marks where you start, and each arc is one hop
          backwards. Hop back as many times as the second number: where you land is the difference.
          If you are asked to hop back more times than the first number, you reach 0 with hops still
          to make, and those are drawn dashed, falling off the end, because no whole number is there
          to land on.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Start at" value={a} min={0} max={MAX - 2} onChange={setA} />
        <Stepper label="Hop back" value={b} min={0} max={MAX} onChange={setB} />
      </ControlRow>
      <div className="mt-5">
        <NumberLine
          min={runsOut ? -Math.min(short, 4) : 0}
          max={MAX}
          hops={hops.filter((h) => h.from >= -4)}
          points={runsOut ? [a, 0] : [a, a - b]}
          label={
            runsOut
              ? `Start at ${a} and hop back ${b} times. After ${a} hops you reach 0, and ${short} more have nowhere to land.`
              : `Start at ${a} and hop back ${b} times, landing on ${a - b}.`
          }
        />
      </div>
      <VizStatus verdict={runsOut ? "runs-out" : "lands"}>
        {runsOut ? (
          <>
            After {a} {a === 1 ? "hop" : "hops"} you reach 0, and {short} more{" "}
            {short === 1 ? "has" : "have"} nowhere to land. So{" "}
            <span className="whitespace-nowrap font-mono">
              {a} − {b}
            </span>{" "}
            is not a whole number.
          </>
        ) : (
          <>
            Start at {a}, hop back {b} {b === 1 ? "time" : "times"}, and you land on {a - b}. So{" "}
            <span className="whitespace-nowrap font-mono">
              {a} − {b} = {a - b}
            </span>
            , and{" "}
            <span className="whitespace-nowrap font-mono">
              {a - b} + {b} = {a}
            </span>{" "}
            takes you back.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
