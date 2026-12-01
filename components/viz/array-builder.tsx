"use client";

import { useState } from "react";
import { Control, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const MAX = 9;

/**
 * Multiplication as an array: so many rows of so many dots. Turning the
 * array on its side swaps rows and columns without adding or removing a dot,
 * which is why the order of the factors does not matter.
 */
export function ArrayBuilder({ rows = 3, columns = 4 }: { rows?: number; columns?: number }) {
  const [r, setR] = useState(rows);
  const [c, setC] = useState(columns);
  const [turned, setTurned] = useState(false);
  const [shownRows, shownColumns] = turned ? [c, r] : [r, c];

  return (
    <Figure
      kind="array-builder"
      title="Array builder"
      description={
        <>
          A rectangle of dots in rows and columns. With 3 rows of 4 dots there are 3 × 4 dots.
          Turning the rectangle on its side makes 4 rows of 3 dots, with exactly the same dots, so 3
          × 4 and 4 × 3 must be equal.
        </>
      }
    >
      <ControlRow>
        <Stepper
          label="Rows"
          value={r}
          min={1}
          max={MAX}
          onChange={(v) => {
            setR(v);
            setTurned(false);
          }}
        />
        <Stepper
          label="Columns"
          value={c}
          min={1}
          max={MAX}
          onChange={(v) => {
            setC(v);
            setTurned(false);
          }}
        />
      </ControlRow>
      <div className="mt-5 flex justify-center">
        <div
          aria-hidden="true"
          data-testid="array"
          data-rows={shownRows}
          data-columns={shownColumns}
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${shownColumns}, 1.25rem)` }}
        >
          {Array.from({ length: shownRows * shownColumns }, (_, i) => (
            <span key={i} className="size-5 border border-fg-secondary bg-active-fill" />
          ))}
        </div>
      </div>
      <VizStatus verdict={turned ? "turned" : "plain"}>
        {shownRows} {shownRows === 1 ? "row" : "rows"} of {shownColumns}:{" "}
        <span className="whitespace-nowrap font-mono">
          {shownRows} × {shownColumns} = {r * c}
        </span>
        .{" "}
        {turned ? (
          <>
            Turned from {r} {r === 1 ? "row" : "rows"} of {c}, with the same dots, so{" "}
            <span className="whitespace-nowrap font-mono">
              {r} × {c} = {c} × {r}
            </span>
            .
          </>
        ) : null}
      </VizStatus>
      <ControlRow>
        <Control onClick={() => setTurned((t) => !t)}>
          {turned ? "Turn it back" : "Turn it on its side"}
        </Control>
      </ControlRow>
    </Figure>
  );
}
