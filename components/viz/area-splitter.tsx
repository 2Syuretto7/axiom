"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Control, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const MAX = 8;
/** Wide enough to see, narrow enough for a phone: b + c is at most 12 columns. */
const PART = 6;

/**
 * The distributive law as a cut: a rows of b + c squares, split after the
 * first b columns into a rows of b and a rows of c. Nothing is added or
 * removed by the cut, so a × (b + c) = a × b + a × c.
 */
export function AreaSplitter() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [c, setC] = useState(2);
  const [split, setSplit] = useState(true);
  const columns = b + c;

  return (
    <Figure
      kind="area-splitter"
      title="Area splitter"
      description={
        <>
          A rectangle of squares, a rows high and b + c columns wide. A cut after the first b
          columns splits it into a rows of b squares, filled, and a rows of c squares, outlined. The
          whole has a × (b + c) squares and the two parts have a × b and a × c, and since the cut
          adds and removes nothing, the two counts are equal.
        </>
      }
    >
      <ControlRow>
        <Stepper label="a" value={a} min={1} max={MAX} onChange={setA} />
        <Stepper label="b" value={b} min={1} max={PART} onChange={setB} />
        <Stepper label="c" value={c} min={1} max={PART} onChange={setC} />
      </ControlRow>
      <div
        aria-hidden="true"
        data-testid="area"
        data-split={split}
        className={cn("mt-5 flex justify-center", split ? "gap-4" : "gap-1")}
      >
        {[
          { part: "b", columns: b, look: "border-fg-secondary bg-active-fill" },
          { part: "c", columns: c, look: "border-accent-500" },
        ].map((p) => (
          <div
            key={p.part}
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${p.columns}, 1.125rem)` }}
          >
            {Array.from({ length: a * p.columns }, (_, i) => (
              <span key={i} data-part={p.part} className={cn("size-[1.125rem] border", p.look)} />
            ))}
          </div>
        ))}
      </div>
      <VizStatus verdict={split ? "split" : "whole"}>
        <span className="whitespace-nowrap font-mono">
          {a} × ({b} + {c}) = {a} × {columns} = {a * columns}
        </span>
        {split ? (
          <>
            , and the parts are{" "}
            <span className="whitespace-nowrap font-mono">
              {a} × {b} + {a} × {c} = {a * b} + {a * c} = {a * b + a * c}
            </span>
            : the same squares, counted in two pieces.
          </>
        ) : (
          <>: one rectangle, counted whole.</>
        )}
      </VizStatus>
      <ControlRow>
        <Control onClick={() => setSplit((x) => !x)}>{split ? "Join the parts" : "Cut it"}</Control>
      </ControlRow>
    </Figure>
  );
}
