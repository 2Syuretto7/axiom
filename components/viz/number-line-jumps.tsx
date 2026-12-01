"use client";

import { useState } from "react";
import { Control, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";
import { NumberLine, type Hop } from "./number-line";

const MAX = 10;

/** Hops of one from `start`, `count` times, forwards or backwards, stopping where the line ends. */
export function unitHops(start: number, count: number, step: 1 | -1): Hop[] {
  return Array.from({ length: count }, (_, i) => {
    const from = start + step * i;
    const to = from + step;
    return { from, to, lost: to < 0 };
  });
}

/**
 * Addition as counting on: start at one number and hop forwards one at a
 * time, as many hops as the other number. Swapping the two lands on the same
 * place, which is the first glimpse of why a + b = b + a.
 */
export function NumberLineJumps({ start = 3, jumps = 4 }: { start?: number; jumps?: number }) {
  const [a, setA] = useState(start);
  const [b, setB] = useState(jumps);
  const [swapped, setSwapped] = useState(false);
  const [first, second] = swapped ? [b, a] : [a, b];
  const sum = a + b;

  return (
    <Figure
      kind="number-line-jumps"
      title="Number-line jumps"
      description={
        <>
          A number line from 0 to 20. A dot marks where you start, and each arc is one hop forwards.
          Start at the first number and make as many hops as the second: you land on their sum. Swap
          them, and you start somewhere else and make a different number of hops, but you land on
          the same place.
        </>
      }
    >
      <ControlRow>
        <Stepper label="First number" value={a} min={0} max={MAX} onChange={setA} />
        <Stepper label="Second number" value={b} min={0} max={MAX} onChange={setB} />
      </ControlRow>
      <div className="mt-5">
        <NumberLine
          max={2 * MAX}
          hops={unitHops(first, second, 1)}
          points={[first, sum]}
          label={`Start at ${first} and make ${second} hops of one, landing on ${sum}.`}
        />
      </div>
      <VizStatus verdict={swapped ? "swapped" : "plain"}>
        Start at {first} and hop {second} {second === 1 ? "time" : "times"}: you land on {sum}. So{" "}
        <span className="whitespace-nowrap font-mono">
          {first} + {second} = {sum}
        </span>
        .
      </VizStatus>
      <ControlRow>
        <Control onClick={() => setSwapped((s) => !s)}>
          {swapped ? "Swap back" : "Swap the numbers"}
        </Control>
      </ControlRow>
    </Figure>
  );
}
