"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { GRID, LISTABLE, diagonalFractions, diagonalPairs, gcd, range } from "@/lib/viz/size";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

type Mode = "pairs" | "fractions";

/**
 * Listing a grid that never ends, one diagonal at a time. In pairs mode the
 * grid is every pair (a, b) of natural numbers; in fractions mode it is
 * every positive fraction p/q, and any not in lowest terms is skipped, as it
 * names a number already listed. Either way each entry gets a place in a
 * single list, so the set is countable.
 */
export function ZigzagLister() {
  const [mode, setMode] = useState<Mode>("pairs");
  const [count, setCount] = useState(8);
  const most = LISTABLE[mode];
  const shown = Math.min(count, most);
  const listed = mode === "pairs" ? diagonalPairs(shown) : diagonalFractions(shown);
  const rows = mode === "pairs" ? range(0, GRID - 1) : range(1, GRID);
  const name = (r: number, c: number) => (mode === "pairs" ? `(${r}, ${c})` : `${r}/${c}`);
  const at = (r: number, c: number) => listed.find((l) => l.row === r && l.col === c);
  const last = listed.at(-1)!;
  /** Whether the listing has gone past this cell: an earlier diagonal, or earlier in the last one. */
  const passed = (r: number, c: number) =>
    r + c < last.row + last.col || (r + c === last.row + last.col && r < last.row);
  const skipped =
    mode === "fractions"
      ? rows.flatMap((p) =>
          rows.filter((q) => gcd(p, q) > 1 && passed(p, q)).map((q) => `${p}/${q}`),
        )
      : [];

  const status =
    mode === "pairs"
      ? `The first ${shown} pairs, taken one diagonal at a time. The last, ${name(last.row, last.col)}, is number ${last.position}, on the diagonal where a + b = ${last.row + last.col}. Every pair is reached in the end: (a, b) is number (a + b)(a + b + 1)/2 + a + 1.`
      : `The first ${shown} positive fractions, one diagonal at a time. The last, ${name(last.row, last.col)}, is number ${last.position}. ${skipped.length === 0 ? "Nothing has been skipped yet." : `Skipped so far: ${skipped.join(", ")}, as each is a fraction already listed in other terms.`} Every positive rational number is reached in the end.`;

  const changeMode = (next: Mode) => {
    setMode(next);
    setCount((c) => Math.min(c, LISTABLE[next]));
  };

  return (
    <Figure
      kind="zigzag-lister"
      title="Listing a grid by diagonals"
      description={
        <>
          A grid that goes on for ever, with its corner of six rows and six columns drawn. In pairs
          mode the cell in row a and column b is the pair (a, b) of natural numbers; in fractions
          mode it is the fraction p over q. The cells are listed one diagonal at a time, each
          diagonal in order of its row, and each listed cell shows its number in the list. In
          fractions mode a fraction not in lowest terms, such as 2 over 2, is skipped. Going row by
          row instead would never leave the first row.
        </>
      }
    >
      <Choice
        label="Grid of"
        options={[
          { value: "pairs" as Mode, label: "Pairs (a, b)" },
          { value: "fractions" as Mode, label: "Fractions p/q" },
        ]}
        value={mode}
        onChange={changeMode}
      />
      <ControlRow>
        <Stepper label="Listed" value={shown} min={1} max={most} onChange={setCount} />
      </ControlRow>
      <div className="mt-4 overflow-x-auto">
        <table
          className="border-collapse font-mono text-mono-label tabular-nums"
          data-testid="grid"
          data-listed={shown}
          data-last={name(last.row, last.col)}
        >
          <caption className="sr-only">
            {mode === "pairs"
              ? "Pairs of natural numbers, with each listed pair's number in the list"
              : "Positive fractions, with each listed fraction's number in the list"}
          </caption>
          <tbody>
            {rows.map((r) => (
              <tr key={r}>
                {rows.map((c) => {
                  const entry = at(r, c);
                  const skip = mode === "fractions" && skipped.includes(`${r}/${c}`);
                  return (
                    <td
                      key={c}
                      data-cell={name(r, c)}
                      data-position={entry?.position ?? ""}
                      className={cn(
                        "h-11 w-12 border text-center align-middle leading-tight",
                        entry
                          ? "border-focus bg-active-fill text-active"
                          : "border-line text-fg-faint",
                      )}
                    >
                      <span className="block">{name(r, c)}</span>
                      <span className="block text-fg-secondary">
                        {entry ? `#${entry.position}` : skip ? "skip" : ""}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <VizStatus verdict={mode}>{status}</VizStatus>
    </Figure>
  );
}
