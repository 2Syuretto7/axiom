"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { PAIR_CONDITIONS, pairs, range } from "@/lib/viz/sets";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * The product {1, ..., m} × {1, ..., n} as a grid, a row for each first
 * entry and a column for each second. The grid always has m × n cells; a
 * condition chosen from a list marks the pairs that meet it.
 */
export function PairGrid() {
  const [m, setM] = useState(4);
  const [n, setN] = useState(6);
  const [key, setKey] = useState(PAIR_CONDITIONS[0].key);
  const condition = PAIR_CONDITIONS.find((c) => c.key === key)!;
  const marked = pairs(m, n, condition);
  const isMarked = (a: number, b: number) => marked.some(([x, y]) => x === a && y === b);

  const status =
    condition.key === "all"
      ? `A has ${m} members and B has ${n}, so the grid has ${m} rows of ${n}: ${m} × ${n} = ${m * n} pairs in A × B.`
      : `Of the ${m * n} pairs in A × B, ${marked.length} ${marked.length === 1 ? "is one of the" : "are"} ${condition.says}.`;

  return (
    <Figure
      kind="pair-grid"
      title="Pairs in a grid"
      description={
        <>
          The product of A, the whole numbers 1 to m, and B, the whole numbers 1 to n, laid out as a
          grid: a row for each first entry a and a column for each second entry b, so the cell in
          row a and column b is the pair (a, b). The grid has m × n cells. A condition chosen from a
          list marks the pairs that meet it, and they are counted.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Members of A" value={m} min={1} max={6} onChange={setM} />
        <Stepper label="Members of B" value={n} min={1} max={6} onChange={setN} />
      </ControlRow>
      <div className="mt-3">
        <Choice
          label="Mark"
          options={PAIR_CONDITIONS.map((c) => ({ value: c.key, label: c.label }))}
          value={key}
          onChange={setKey}
        />
      </div>
      <div className="mt-4" data-testid="grid" data-count={marked.length} data-size={m * n}>
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">
            {`The pairs of A × B: a row for each a from 1 to ${m}, a column for each b from 1 to ${n}`}
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="h-9 w-10 border-b border-line px-1 text-left font-normal text-fg-faint"
              >
                a \ b
              </th>
              {range(1, n).map((b) => (
                <th
                  key={b}
                  scope="col"
                  className="h-9 w-10 border-b border-line text-center font-normal text-fg-faint"
                >
                  {b}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {range(1, m).map((a) => (
              <tr key={a}>
                <th
                  scope="row"
                  className="h-9 border-b border-line px-1 text-left font-normal text-fg-faint"
                >
                  {a}
                </th>
                {range(1, n).map((b) => {
                  const on = condition.key !== "all" && isMarked(a, b);
                  return (
                    <td
                      key={b}
                      data-a={a}
                      data-b={b}
                      data-mark={isMarked(a, b) ? "yes" : "no"}
                      aria-label={`(${a}, ${b})${condition.key === "all" ? "" : isMarked(a, b) ? ", marked" : ", not marked"}`}
                      className={cn(
                        "h-9 w-10 border text-center text-mono-label tabular-nums",
                        on
                          ? "border-focus bg-active-fill text-active"
                          : "border-line text-fg-faint",
                      )}
                    >
                      {`${a},${b}`}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <VizStatus verdict={condition.key}>{status}</VizStatus>
    </Figure>
  );
}
