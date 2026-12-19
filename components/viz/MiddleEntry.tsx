"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** log10 of C(n, floor(n/2)), as a sum. */
function log10Middle(n: number): number {
  const k = Math.floor(n / 2);
  let s = 0;
  for (let i = 1; i <= k; i++) s += Math.log10((n - k + i) / i);
  return s;
}

const show = (lg: number) => {
  if (lg < 15) return Math.round(10 ** lg).toLocaleString("en-IN");
  const e = Math.floor(lg);
  return `${(10 ** (lg - e)).toFixed(4)} × 10^${e}`;
};

/** Lovász 3.7: the middle entry of row n lies between 2^n/(n + 1) and 2^n, and is about 2^n √(2/(πn)). */
export function MiddleEntry() {
  const [n, setN] = useState(500);
  const lgMid = log10Middle(n);
  const lg2n = n * Math.log10(2);
  const rows: [string, number][] = [
    ["average 2^n/(n + 1)", lg2n - Math.log10(n + 1)],
    ["Stirling: 2^n √(2/(πn))", lg2n + 0.5 * Math.log10(2 / (Math.PI * n))],
    ["middle entry C(n, ⌊n/2⌋)", lgMid],
    ["row sum 2^n", lg2n],
  ];
  return (
    <Viz label="the largest entry in a row">
      <Controls>
        <Stepper label="n" value={n} min={2} max={3000} onChange={setN} />
      </Controls>
      <table className="viz-table">
        <thead>
          <tr>
            <th>quantity</th>
            <th>value</th>
            <th>digits</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, lg]) => (
            <tr key={name} className={name.startsWith("middle") ? "hot" : undefined}>
              <td>{name}</td>
              <td className="mono-line">{show(lg)}</td>
              <td>{Math.floor(lg + 1e-9) + 1}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`The middle entry is at least the average of the ${n + 1} entries of the row and less than their sum. Stirling's formula is off by a factor of ${(10 ** (lgMid - rows[1][1])).toFixed(5)}${n % 2 === 1 ? " (for odd n the formula is meant for even rows, so compare with n ± 1)" : ""}.`}
      </Readout>
    </Viz>
  );
}
