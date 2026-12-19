"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** log10 of n!, summed exactly enough for display. */
function log10Fact(n: number): number {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log10(i);
  return s;
}

const sci = (lg: number) => {
  const e = Math.floor(lg);
  return `${(10 ** (lg - e)).toFixed(3)} × 10^${e}`;
};

/** Lovász 2.2: crude bounds on n!, and Stirling's formula. */
export function StirlingRatio() {
  const [n, setN] = useState(10);
  const lf = log10Fact(n);
  const lStirling = n * Math.log10(n / Math.E) + 0.5 * Math.log10(2 * Math.PI * n);
  const rows: [string, number][] = [
    ["2^(n−1)", (n - 1) * Math.log10(2)],
    ["(n/e)^n", n * Math.log10(n / Math.E)],
    ["Stirling: (n/e)^n √(2πn)", lStirling],
    ["n!", lf],
    ["n^(n−1)", (n - 1) * Math.log10(n)],
  ];
  return (
    <Viz label="how large is n factorial">
      <Controls>
        <Stepper label="n" value={n} min={1} max={1000} onChange={setN} />
      </Controls>
      <table className="viz-table">
        <thead>
          <tr>
            <th>quantity</th>
            <th>value</th>
            <th>decimal digits</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, lg]) => (
            <tr key={name} className={name === "n!" ? "hot" : undefined}>
              <td>{name}</td>
              <td className="mono-line">{lg < 15 ? Math.round(10 ** lg).toLocaleString("en-IN") : sci(lg)}</td>
              <td>{Math.floor(lg + 1e-9) + 1}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`For n = ${n}, n! divided by Stirling's approximation is ${(10 ** (lf - lStirling)).toFixed(6)}: the relative error is about 1/(12n) = ${(1 / (12 * n)).toFixed(6)}. The crude bounds 2^(n−1) ≤ n! ≤ n^(n−1) are ${(lf - (n - 1) * Math.log10(2)).toFixed(1)} and ${((n - 1) * Math.log10(n) - lf).toFixed(1)} powers of ten away from n!; (n/e)^n ≤ n! is much closer.`}
      </Readout>
    </Viz>
  );
}
