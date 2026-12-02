"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { cutSquares, euclidSteps } from "@/lib/viz/numbers";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const PAIRS: Array<[number, number]> = [
  [30, 12],
  [45, 27],
  [21, 8],
];

const WIDTH = 300;

const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/**
 * Euclid's algorithm as cutting squares from a rectangle. Each round cuts the
 * largest squares that fit and leaves a thinner strip: one division with
 * remainder. The last squares fit exactly, and their side is the highest
 * common factor of the rectangle's sides.
 */
export function EuclidRectangles() {
  const [pair, setPair] = useState(0);
  const [cuts, setCuts] = useState(0);
  const [a, b] = PAIRS[pair];
  const rounds = cutSquares(a, b);
  const steps = euclidSteps(a, b);
  const done = cuts === rounds.length;
  const scale = WIDTH / a;
  const step = steps[cuts - 1];
  const rest = rounds[cuts - 1]?.rest;

  return (
    <Figure
      kind="euclid-rectangles"
      title="Square cutter"
      description={
        <>
          A rectangle, from which each round cuts the largest squares that fit, leaving a thinner
          strip. Each round is one line of Euclid&apos;s algorithm: dividing the longer side by the
          shorter, the number of squares is the quotient and the strip left is the remainder. The
          newest squares are shaded. The last squares fit with nothing left over, and their side is
          the highest common factor of the sides of the rectangle.
        </>
      }
    >
      <Choice
        label="Rectangle"
        value={pair}
        options={PAIRS.map(([x, y], i) => ({ value: i, label: `${x} by ${y}` }))}
        onChange={(i) => {
          setPair(i);
          setCuts(0);
        }}
      />
      <div className="mt-5 flex justify-center">
        <svg
          aria-hidden="true"
          data-testid="rectangle"
          data-squares={rounds.slice(0, cuts).reduce((s, r) => s + r.squares.length, 0)}
          width={WIDTH}
          height={b * scale}
          viewBox={`-0.5 -0.5 ${a + 1} ${b + 1}`}
          className="block h-auto max-w-full"
        >
          <rect
            x={0}
            y={0}
            width={a}
            height={b}
            className="fill-raised stroke-fg-secondary"
            vectorEffect="non-scaling-stroke"
          />
          {rounds.slice(0, cuts).flatMap((r, k) =>
            r.squares.map((s, j) => (
              <g key={`${k}-${j}`}>
                <rect
                  x={s.x}
                  y={s.y}
                  width={s.w}
                  height={s.h}
                  className={cn(
                    "stroke-fg-secondary",
                    k === cuts - 1 ? "fill-active-fill stroke-focus" : "fill-canvas",
                  )}
                  vectorEffect="non-scaling-stroke"
                />
                {s.w * scale >= 22 ? (
                  <text
                    x={s.x + s.w / 2}
                    y={s.y + s.h / 2}
                    fontSize={12 / scale}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="fill-fg font-mono"
                  >
                    {s.w}
                  </text>
                ) : null}
              </g>
            )),
          )}
        </svg>
      </div>
      <ol
        aria-label="Divisions"
        className="mt-4 space-y-1 font-mono text-small text-fg tabular-nums"
      >
        {steps.slice(0, cuts).map((s, k) => (
          <li key={k} data-line={k}>
            {s.a} = {s.q} × {s.b} + {s.r}
          </li>
        ))}
      </ol>
      <VizStatus verdict={done ? "done" : "cutting"}>
        {cuts === 0
          ? `A ${a} by ${b} rectangle. The largest squares that fit have side ${b}.`
          : done
            ? `${step.a} = ${step.q} × ${step.b} + 0: the squares of side ${step.b} fit exactly, with nothing left. So hcf(${a}, ${b}) = ${step.b}, and squares of side ${step.b} tile the whole rectangle.`
            : `${step.a} = ${step.q} × ${step.b} + ${step.r}: ${words[step.q] ?? step.q} ${step.q === 1 ? "square" : "squares"} of side ${step.b}, leaving a strip ${Math.max(rest.w, rest.h)} by ${Math.min(rest.w, rest.h)}. Its sides have the same common factors as ${step.a} and ${step.b}.`}
      </VizStatus>
      <ControlRow>
        <Control disabled={done} onClick={() => setCuts((k) => k + 1)}>
          Cut squares
        </Control>
        <Control disabled={cuts === 0} onClick={() => setCuts(0)}>
          Start again
        </Control>
      </ControlRow>
    </Figure>
  );
}
