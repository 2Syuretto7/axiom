"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

const SPEEDS = { "1e-9": "10⁻⁹ s", "1e-11": "10⁻¹¹ s", "1e-12": "10⁻¹² s" } as const;
const BUDGETS = { "1": "a second", "60": "a minute", "86400": "a day", "31557600": "a year" } as const;
type Speed = keyof typeof SPEEDS;
type Budget = keyof typeof BUDGETS;

const lg = Math.log2;
function lgFact(n: number): number {
  let s = 0;
  for (let k = 2; k <= n; k++) s += lg(k);
  return s;
}

/** Each entry gives lg f(n); we find the largest n with lg f(n) ≤ L by doubling and bisection. */
const CLASSES: { name: string; lgf: (n: number) => number }[] = [
  { name: "n", lgf: (n) => lg(n) },
  { name: "n lg n", lgf: (n) => lg(n) + lg(Math.max(lg(n), 1e-300)) },
  { name: "n²", lgf: (n) => 2 * lg(n) },
  { name: "n³", lgf: (n) => 3 * lg(n) },
  { name: "2ⁿ", lgf: (n) => n },
  { name: "n!", lgf: lgFact },
];

function largest(lgf: (n: number) => number, L: number): number {
  if (lgf(2) > L) return 1;
  let hi = 2;
  while (lgf(hi * 2) <= L) hi *= 2;
  let lo = hi;
  hi *= 2;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (lgf(mid) <= L) lo = mid;
    else hi = mid;
  }
  return lo;
}

function show(n: number): string {
  if (n < 1e7) return n.toLocaleString("en-IN");
  const e = Math.floor(Math.log10(n));
  return `${(n / 10 ** e).toFixed(1)} × 10^${e}`;
}

export function TimeBudget() {
  const [speed, setSpeed] = useState<Speed>("1e-9");
  const [budget, setBudget] = useState<Budget>("1");
  const ops = Number(budget) / Number(speed);
  const L = lg(ops);
  return (
    <Viz label="how big a problem fits in the time">
      <Controls>
        <Choice label="one operation takes" value={speed} onChange={setSpeed} options={Object.entries(SPEEDS).map(([v, l]) => ({ value: v as Speed, label: l }))} />
        <Choice label="time allowed" value={budget} onChange={setBudget} options={Object.entries(BUDGETS).map(([v, l]) => ({ value: v as Budget, label: l }))} />
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>operations f(n)</th>
            <th>largest n</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>lg n</td>
            <td>{`2^(${show(Math.floor(ops))})`}</td>
          </tr>
          {CLASSES.map((c) => (
            <tr key={c.name}>
              <td>{c.name}</td>
              <td>{show(largest(c.lgf, L))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`In ${BUDGETS[budget]} at ${SPEEDS[speed]} per operation we can do about ${show(Math.round(ops))} operations. Multiplying the speed by 100 multiplies the reachable n by 100 for a linear algorithm and by 10 for a quadratic one, but adds only about ${lg(100).toFixed(1)} to n for 2ⁿ.`}
      </Readout>
    </Viz>
  );
}
