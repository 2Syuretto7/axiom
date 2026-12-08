"use client";

import { useState } from "react";
import { MAX_THREES, MAX_TWOS, divisorGrid, divisorsByTrial } from "@/lib/viz/size";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** 1, 2, 2², 2³ and so on. */
const power = (base: number, k: number) =>
  k === 0 ? "1" : k === 1 ? `${base}` : `${base}${SUPERSCRIPT[k]}`;

/**
 * The divisors of 2^a × 3^b in a grid, the divisor 2^i × 3^j in row i and
 * column j. Each divisor has exactly one cell and each cell is a divisor,
 * a bijection, so the divisors number (a + 1)(b + 1); trying every number
 * up to 2^a × 3^b finds the same ones.
 */
export function DivisorGrid() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const n = 2 ** a * 3 ** b;
  const grid = divisorGrid(a, b);
  const found = divisorsByTrial(n);
  const cells = (a + 1) * (b + 1);
  const written =
    a === 0 && b === 0
      ? "1"
      : [a ? power(2, a) : "", b ? power(3, b) : ""].filter(Boolean).join(" × ");

  const status = `${n} = ${written} has ${cells} ${cells === 1 ? "divisor" : "divisors"}: each is 2ⁱ × 3ʲ for exactly one i from 0 to ${a} and one j from 0 to ${b}, so the divisors pair off with the ${a + 1} × ${b + 1} cells of the grid. Trying every number from 1 to ${n} finds the same ${found.length}.`;

  return (
    <Figure
      kind="divisor-grid"
      title="Counting divisors with a grid"
      description={
        <>
          The divisors of 2 to the power a times 3 to the power b, with a from 0 to 4 and b from 0
          to 3, set out in a grid: the divisor 2 to the i times 3 to the j sits in row i and column
          j. Every divisor has exactly one cell, and every cell holds a divisor, so counting the
          cells counts the divisors: a + 1 rows times b + 1 columns. Below, the divisors found by
          trying every number in turn agree.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Powers of 2" value={a} min={0} max={MAX_TWOS} onChange={setA} />
        <Stepper label="Powers of 3" value={b} min={0} max={MAX_THREES} onChange={setB} />
      </ControlRow>
      <div className="mt-4 overflow-x-auto">
        <table
          className="border-collapse font-mono text-small tabular-nums"
          data-testid="grid"
          data-cells={cells}
        >
          <caption className="sr-only">
            The divisors of {n}: a row for each power of 2, a column for each power of 3
          </caption>
          <thead>
            <tr>
              <th scope="col" className="h-9 px-2 text-left font-normal text-fg-faint">
                <span className="sr-only">Power of 2</span>
              </th>
              {grid[0].map((_, j) => (
                <th
                  key={j}
                  scope="col"
                  className="h-9 min-w-12 border-b border-line px-2 text-right font-normal text-fg-faint"
                >
                  {`×${power(3, j)}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.map((row, i) => (
              <tr key={i}>
                <th
                  scope="row"
                  className="h-9 border-r border-line px-2 text-left font-normal text-fg-faint"
                >
                  {power(2, i)}
                </th>
                {row.map((d, j) => (
                  <td key={j} data-row={i} data-col={j} className="h-9 px-2 text-right text-fg">
                    {d}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p
        className="mt-4 font-mono text-small break-words text-fg-secondary"
        data-testid="trial"
        data-count={found.length}
      >
        {`By trial: ${found.join(", ")}`}
      </p>
      <VizStatus verdict={a === 0 || b === 0 ? "one-prime" : "grid"}>{status}</VizStatus>
    </Figure>
  );
}
