"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  PAIR_INPUTS,
  PAIR_OUTPUTS,
  PAIR_PRESETS,
  checkPairs,
  listed,
  type PairGrid,
} from "@/lib/viz/functions";
import { Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A set of pairs from {1, 2, 3, 4} to {p, q, r} as a grid that can be
 * changed cell by cell. It is a function exactly when every row, every
 * input, has exactly one marked cell; the status names an input with no
 * output or with two.
 */
export function FunctionChecker() {
  const [grid, setGrid] = useState<PairGrid>(PAIR_PRESETS[0].grid);
  const check = checkPairs(grid);
  const pairs = PAIR_INPUTS.flatMap((a, i) =>
    PAIR_OUTPUTS.filter((_, j) => grid[i][j]).map((b) => `(${a}, ${b})`),
  );

  const toggle = (i: number, j: number) =>
    setGrid((g) => g.map((row, r) => row.map((on, c) => (r === i && c === j ? !on : on))));

  const outputOf = (i: number) => PAIR_OUTPUTS.find((_, j) => grid[i][j]);
  const status =
    check.verdict === "function"
      ? `Every input has exactly one output, so these pairs are a function from {1, 2, 3, 4} to {p, q, r}: ${PAIR_INPUTS.map((a, i) => `f(${a}) = ${outputOf(i)}`).join(", ")}.`
      : check.verdict === "missing"
        ? `${listed(check.missing)} ${check.missing.length === 1 ? "has" : "have"} no output, so these pairs are not a function from {1, 2, 3, 4}.`
        : `${listed(check.many)} ${check.many.length === 1 ? "has" : "have"} more than one output, so these pairs are not a function.`;

  return (
    <Figure
      kind="function-checker"
      title="Is it a function?"
      description={
        <>
          A set of pairs from the inputs 1, 2, 3 and 4 to the outputs p, q and r, drawn as a grid
          with a row for each input and a column for each output. Each cell says yes if the pair is
          in the set and no if it is not, and pressing a cell changes it. The set is a function
          exactly when every row has exactly one yes: an input with no yes has no output, and an
          input with two has two outputs. Columns may have any number of yeses, or none.
        </>
      }
    >
      <ControlRow>
        {PAIR_PRESETS.map((p) => (
          <Control key={p.key} onClick={() => setGrid(p.grid)}>
            {p.label}
          </Control>
        ))}
      </ControlRow>
      <table className="mt-4 border-collapse font-mono text-small" data-testid="grid">
        <caption className="sr-only">
          The pairs: a row for each input from 1 to 4, a column for each output p, q and r
        </caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="h-10 border-b border-line px-2 text-left font-normal text-fg-faint"
            >
              In \ out
            </th>
            {PAIR_OUTPUTS.map((b) => (
              <th
                key={b}
                scope="col"
                className="h-10 w-11 border-b border-line text-center font-normal text-fg-faint"
              >
                {b}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PAIR_INPUTS.map((a, i) => {
            const count = grid[i].filter(Boolean).length;
            return (
              <tr key={a} data-input={a} data-outputs={count}>
                <th
                  scope="row"
                  className={cn(
                    "h-11 border-b px-2 text-left font-normal",
                    count === 1 ? "border-line text-fg-secondary" : "border-focus text-fg",
                  )}
                >
                  {a}
                </th>
                {PAIR_OUTPUTS.map((b, j) => {
                  const on = grid[i][j];
                  return (
                    <td key={b} className="h-11 w-11 p-0.5 text-center">
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-label={`(${a}, ${b}) in the set: ${on ? "yes" : "no"}`}
                        onClick={() => toggle(i, j)}
                        className={cn(
                          "inline-flex h-10 w-10 items-center justify-center rounded-control border border-line",
                          on ? "bg-active-fill text-active" : "bg-canvas text-fg-faint",
                        )}
                      >
                        {on ? "yes" : "no"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p
        className="mt-4 font-mono text-small break-words text-fg"
        data-testid="pairs"
        data-count={pairs.length}
      >
        {pairs.length === 0 ? "No pairs" : pairs.join(", ")}
      </p>
      <VizStatus verdict={check.verdict}>{status}</VizStatus>
    </Figure>
  );
}
