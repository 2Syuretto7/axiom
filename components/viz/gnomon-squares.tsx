"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const MAX = 10;

/**
 * A square of counters grown one border at a time. Turning an n by n square
 * into an n + 1 by n + 1 square takes an L-shaped border of n + n + 1
 * counters: the next odd number. So the odd numbers add up to the squares.
 */
export function GnomonSquares() {
  const [n, setN] = useState(4);
  const odds = Array.from({ length: n }, (_, k) => 2 * k + 1);
  const border = 2 * n - 1;

  return (
    <Figure
      kind="gnomon-squares"
      title="Square grower"
      description={
        <>
          A square of counters, n along each side. Each counter is shaded by the L-shaped border it
          was added in, and the newest border is outlined. Adding a border puts n counters along one
          side, n along the other and one in the corner, which is 2 × n + 1 counters, always an odd
          number. So each square is the sum of the odd numbers up to its last border.
        </>
      }
    >
      <div className="flex justify-center">
        <div
          aria-hidden="true"
          data-testid="square"
          data-side={n}
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${n}, 1.25rem)` }}
        >
          {Array.from({ length: n * n }, (_, i) => {
            const layer = Math.max(Math.floor(i / n), i % n);
            const newest = layer === n - 1;
            return (
              <span
                key={i}
                data-layer={layer}
                className={cn(
                  "size-5 border",
                  newest
                    ? "border-accent-500 bg-canvas"
                    : layer % 2 === 0
                      ? "border-fg-secondary bg-active-fill"
                      : "border-fg-faint bg-raised",
                )}
              />
            );
          })}
        </div>
      </div>
      <VizStatus verdict={`side-${n}`}>
        {n} × {n} = {n * n} = <span className="font-mono">{odds.join(" + ")}</span>.{" "}
        {n > 1
          ? `The newest border has ${n - 1} + ${n - 1} + 1 = ${border} counters.`
          : "One counter: the first odd number."}
      </VizStatus>
      <ControlRow>
        <Control onClick={() => setN((k) => k + 1)} disabled={n === MAX}>
          Add a border
        </Control>
        <Control onClick={() => setN((k) => k - 1)} disabled={n === 1}>
          Take one away
        </Control>
      </ControlRow>
    </Figure>
  );
}
