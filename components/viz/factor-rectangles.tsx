"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { factorPairs, factors, shape } from "@/lib/viz/numbers";
import { Control, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const CELL = 16;

/**
 * Chairs set out in equal rows. Every rectangle of n chairs is a factor pair
 * of n, rows times length, so stepping through the rectangles lists every
 * factor. A prime makes only one long row; a square makes one square.
 */
export function FactorRectangles() {
  const [n, setN] = useState(12);
  const [i, setI] = useState(0);
  const pairs = factorPairs(n);
  const at = Math.min(i, pairs.length - 1);
  const [rows, cols] = pairs[at];
  const all = factors(n);
  const kind = shape(n);

  return (
    <Figure
      kind="factor-rectangles"
      title="Chair rectangles"
      description={
        <>
          A number of chairs, set out in equal rows. Each rectangle that uses every chair is a pair
          of factors, the number of rows and the length of each row, and the list beneath names
          every pair. A prime number of chairs makes only one rectangle, a single long row. A square
          number makes one rectangle that is a square, whose factor is its own partner, so it has an
          odd number of factors.
        </>
      }
    >
      <Stepper
        label="Chairs"
        value={n}
        min={2}
        max={30}
        onChange={(v) => {
          setN(v);
          setI(0);
        }}
      />
      <div className="mt-5 flex justify-center">
        <svg
          aria-hidden="true"
          data-testid="rectangle"
          data-rows={rows}
          data-cols={cols}
          width={cols * CELL}
          height={rows * CELL}
          viewBox={`0 0 ${cols * CELL} ${rows * CELL}`}
          className="block h-auto max-w-full"
        >
          {Array.from({ length: rows * cols }, (_, k) => (
            <circle
              key={k}
              cx={(k % cols) * CELL + CELL / 2}
              cy={Math.floor(k / cols) * CELL + CELL / 2}
              r={CELL / 2 - 3}
              className={rows === cols ? "fill-accent-500" : "fill-fg-secondary"}
            />
          ))}
        </svg>
      </div>
      <ol
        className="mt-4 flex flex-wrap justify-center gap-2 font-mono text-small"
        aria-label="Pairs"
      >
        {pairs.map(([d, k], j) => (
          <li
            key={d}
            aria-current={j === at ? "true" : undefined}
            className={cn(
              "border px-2 py-1",
              j === at
                ? "border-focus bg-active-fill text-active"
                : "border-line text-fg-secondary",
            )}
          >
            {d} × {k}
          </li>
        ))}
      </ol>
      <VizStatus verdict={kind}>
        {n} = {rows} × {cols}: {rows} {rows === 1 ? "row" : "rows"} of {cols}. Rectangle {at + 1} of{" "}
        {pairs.length}.{" "}
        {kind === "prime"
          ? `One long row is the only rectangle, so ${n} has exactly two factors, 1 and ${n}: it is prime.`
          : kind === "square"
            ? `One rectangle is a square, ${Math.sqrt(n)} × ${Math.sqrt(n)}, a factor paired with itself, so ${n} has an odd number of factors: ${all.join(", ")}.`
            : `Each rectangle gives two factors, so ${n} has ${all.length}: ${all.join(", ")}.`}
      </VizStatus>
      <ControlRow>
        <Control disabled={pairs.length === 1} onClick={() => setI((at + 1) % pairs.length)}>
          Next rectangle
        </Control>
      </ControlRow>
    </Figure>
  );
}
