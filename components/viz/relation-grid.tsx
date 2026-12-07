"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { range } from "@/lib/viz/sets";
import {
  GRID_PRESETS,
  GRID_SIZE,
  converse,
  gridOf,
  pairsOf,
  showPairs,
  type Grid,
} from "@/lib/viz/relations";
import { Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A relation on {1, 2, 3, 4} as a grid of sixteen cells, one for each pair,
 * each pressed to put its pair in the relation or take it out. A rule can
 * fill the grid, and the converse turns every pair round, reflecting the
 * grid in its diagonal.
 */
export function RelationGrid() {
  const [grid, setGrid] = useState<Grid>(() => gridOf(GRID_SIZE, GRID_PRESETS[0].holds));
  const pairs = pairsOf(grid);
  const turned = converse(grid);
  const symmetric = pairsOf(turned).join() === pairs.join();
  const all = GRID_SIZE * GRID_SIZE;

  const toggle = (a: number, b: number) =>
    setGrid((g) => g.map((row, i) => row.map((on, j) => (i === a - 1 && j === b - 1 ? !on : on))));

  const status =
    pairs.length === 0
      ? `R is empty: it relates nothing, and its converse is empty too. It is still a relation, one of the 2¹⁶ = 65,536 relations on {1, 2, 3, 4}.`
      : `R has ${pairs.length} of the ${all} pairs in A × A. Its converse turns each of them round${
          symmetric ? ", which gives R back: every pair here comes with its reverse." : "."
        }`;

  return (
    <Figure
      kind="relation-grid"
      title="A relation as a grid"
      description={
        <>
          A relation on the set 1 to 4, drawn as a grid with a row for each first entry a and a
          column for each second entry b. Each of the sixteen cells says yes if the pair (a, b) is
          in the relation and no if it is not, and pressing a cell changes it. A rule can fill the
          grid: a divides b, a less than b, a equals b, or nothing at all. The converse turns every
          pair round, which reflects the grid in its diagonal from top left to bottom right.
        </>
      }
    >
      <ControlRow>
        {GRID_PRESETS.map((p) => (
          <Control key={p.key} onClick={() => setGrid(gridOf(GRID_SIZE, p.holds))}>
            {p.label}
          </Control>
        ))}
        <Control onClick={() => setGrid(converse)}>Converse</Control>
      </ControlRow>
      <table className="mt-4 border-collapse font-mono text-small" data-testid="grid">
        <caption className="sr-only">
          The pairs of A × A for A = 1 to 4: a row for each a, a column for each b
        </caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="h-10 border-b border-line px-2 text-left font-normal text-fg-faint"
            >
              a \ b
            </th>
            {range(1, GRID_SIZE).map((b) => (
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
          {range(1, GRID_SIZE).map((a) => (
            <tr key={a}>
              <th
                scope="row"
                className="h-11 border-b border-line px-2 text-left font-normal text-fg-secondary"
              >
                {a}
              </th>
              {range(1, GRID_SIZE).map((b) => {
                const on = grid[a - 1][b - 1];
                return (
                  <td key={b} className="h-11 w-11 p-0.5 text-center">
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={`(${a}, ${b}) in R: ${on ? "yes" : "no"}`}
                      onClick={() => toggle(a, b)}
                      data-cell={`${a}-${b}`}
                      className={cn(
                        "inline-flex h-10 w-10 items-center justify-center rounded-control border",
                        a === b ? "border-focus" : "border-line",
                        on ? "bg-active-fill text-active" : "bg-canvas text-fg-faint",
                      )}
                    >
                      {on ? "yes" : "no"}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p
        className="mt-4 font-mono text-small break-words text-fg"
        data-testid="pairs"
        data-count={pairs.length}
        data-list={pairs.map(([a, b]) => `${a}-${b}`).join(",")}
      >
        R = {showPairs(pairs)}
      </p>
      <VizStatus verdict={pairs.length === 0 ? "empty" : "relation"}>{status}</VizStatus>
    </Figure>
  );
}
