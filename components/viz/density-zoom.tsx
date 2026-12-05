"use client";

import { useState } from "react";
import { show, type Frac } from "@/lib/viz/fractions";
import { between, minus, type Between } from "@/lib/viz/rationals";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const LEFT: Frac = { n: 1, d: 3 };
const RIGHT: Frac = { n: 1, d: 2 };
/** Enough to make the point; after this the marks are too close to tell apart. */
const MOST = 8;

const value = (f: Frac) => f.n / f.d;
/** Where a number sits along the line from LEFT to RIGHT, from 0 to 1. */
const along = (f: Frac) => (value(f) - value(LEFT)) / (value(RIGHT) - value(LEFT));

/**
 * Finding a rational between two rationals, again and again: each new
 * number lies between the left end and the last one found, by averaging or
 * by the mediant. The marks crowd towards the left end but never reach it,
 * and the gap that is left always has room for another.
 */
export function DensityZoom() {
  const [how, setHow] = useState<Between>("average");
  const [steps, setSteps] = useState(0);
  const found = between(LEFT, RIGHT, steps, how);
  const last = found.at(-1);
  const before = found.at(-2) ?? RIGHT;

  return (
    <Figure
      kind="density-zoom"
      title="Room between"
      description={
        <>
          A number line from 1/3 to 1/2. Each press finds a number between 1/3 and the last number
          found, and marks it. The marks crowd towards 1/3 without reaching it, and the list below
          the line gives each number and its gap from 1/3.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Find a number between by"
          options={[
            { value: "average", label: "Averaging" },
            { value: "mediant", label: "The mediant" },
          ]}
          value={how}
          onChange={(next) => {
            setHow(next);
            setSteps(0);
          }}
        />
      </ControlRow>
      <ControlRow>
        <Control disabled={steps >= MOST} onClick={() => setSteps((s) => s + 1)}>
          Find one between
        </Control>
        <Control disabled={steps === 0} onClick={() => setSteps(0)}>
          Start again
        </Control>
      </ControlRow>
      <div className="mt-6" aria-hidden="true">
        <div className="relative h-10 border-b border-fg-secondary">
          {[LEFT, RIGHT].map((f) => (
            <span
              key={show(f)}
              className="absolute bottom-0 h-4 w-px bg-fg"
              style={{ left: `${along(f) * 100}%` }}
            />
          ))}
          {found.map((f, i) => (
            <span
              key={i}
              data-point=""
              className={
                i === found.length - 1
                  ? "absolute bottom-0 h-6 w-0.5 bg-accent-500"
                  : "absolute bottom-0 h-3 w-px bg-fg-secondary"
              }
              style={{ left: `${along(f) * 100}%` }}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between font-mono text-small text-fg-secondary">
          <span>{show(LEFT)}</span>
          <span>{show(RIGHT)}</span>
        </div>
      </div>
      <ol
        className="mt-4 space-y-1 font-mono text-small text-fg-secondary"
        data-testid="points"
        data-count={found.length}
      >
        {found.map((f, i) => (
          <li key={i}>
            {i + 1}. {show(f)}, gap from {show(LEFT)}: {show(minus(f, LEFT))}
          </li>
        ))}
      </ol>
      <VizStatus verdict={last ? "between" : "start"}>
        {last ? (
          <>
            Between <span className="font-mono">{show(LEFT)}</span> and{" "}
            <span className="font-mono">{show(before)}</span> lies{" "}
            <span className="font-mono">{show(last)}</span>,{" "}
            {how === "average" ? "their average" : "their mediant"}. The gap from{" "}
            <span className="font-mono">{show(LEFT)}</span> is now{" "}
            <span className="font-mono">{show(minus(last, LEFT))}</span>, and there is room in it
            for another.
          </>
        ) : (
          <>
            Two rationals, <span className="font-mono">{show(LEFT)}</span> and{" "}
            <span className="font-mono">{show(RIGHT)}</span>. Find one between them, then one
            between the left end and that, as often as you like.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
