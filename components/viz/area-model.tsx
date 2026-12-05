"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { grid, multiply, show } from "@/lib/viz/fractions";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A fraction of a fraction as a rectangle: the second fraction is shaded in
 * columns, and the first takes that many rows of it. The cells in both are
 * the product, top times top out of bottom times bottom.
 */
export function AreaModel() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [c, setC] = useState(4);
  const [d, setD] = useState(5);
  const first = { n: a, d: b };
  const second = { n: c, d };
  const { cells, both, total } = grid(first, second);
  const product = multiply(first, second);
  const verdict = both === 0 ? "zero" : a === b ? "all-of-it" : "part-of-it";

  return (
    <Figure
      kind="area-model"
      title="Area model"
      description={
        <>
          A square cut into rows and columns. The second fraction is shaded in columns: its
          denominator is the number of columns and its numerator the number shaded. The first
          fraction takes rows of that: its denominator is the number of rows and its numerator the
          number taken. The cells that are both shaded and taken, drawn darker, are the first
          fraction of the second, and they are top times top of bottom times bottom.
        </>
      }
    >
      <ControlRow>
        <Stepper label="First numerator" value={a} min={0} max={b} onChange={setA} />
        <Stepper
          label="First denominator"
          value={b}
          min={1}
          max={6}
          onChange={(x) => {
            setB(x);
            setA((v) => Math.min(v, x));
          }}
        />
      </ControlRow>
      <ControlRow>
        <Stepper label="Second numerator" value={c} min={0} max={d} onChange={setC} />
        <Stepper
          label="Second denominator"
          value={d}
          min={1}
          max={6}
          onChange={(x) => {
            setD(x);
            setC((v) => Math.min(v, x));
          }}
        />
      </ControlRow>
      <div className="mt-5 flex justify-center">
        <div
          aria-hidden="true"
          data-testid="area"
          data-both={both}
          data-total={total}
          className="grid size-60 max-w-full border border-fg-secondary"
          style={{
            gridTemplateColumns: `repeat(${d}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${b}, minmax(0, 1fr))`,
          }}
        >
          {cells.map((cell) => (
            <span
              key={`${cell.row}-${cell.column}`}
              data-cell=""
              data-shaded={cell.shaded}
              data-taken={cell.taken}
              className={cn(
                "border border-line",
                cell.shaded && cell.taken
                  ? "bg-accent-500"
                  : cell.shaded
                    ? "bg-active-fill"
                    : cell.taken
                      ? "bg-raised"
                      : "",
              )}
            />
          ))}
        </div>
      </div>
      <VizStatus verdict={verdict}>
        <span className="whitespace-nowrap font-mono">{show(first)}</span> of{" "}
        <span className="whitespace-nowrap font-mono">{show(second)}</span>: {a} of the {b}{" "}
        {b === 1 ? "row" : "rows"} of the {c} shaded {c === 1 ? "column" : "columns"}, which is{" "}
        <span className="whitespace-nowrap font-mono">
          {a} × {c} = {both}
        </span>{" "}
        of the{" "}
        <span className="whitespace-nowrap font-mono">
          {b} × {d} = {total}
        </span>{" "}
        cells. So{" "}
        <span className="whitespace-nowrap font-mono">
          {show(first)} × {show(second)} = {both}/{total}
        </span>
        {product.d !== total && both !== 0 ? (
          <>
            , which is <span className="font-mono">{show(product)}</span>
          </>
        ) : null}
        .
      </VizStatus>
    </Figure>
  );
}
