"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const f = (n: number): number => (n <= 1 ? 0 : f(Math.ceil(n / 2)) + f(Math.floor(n / 2)) + n - 1);
const clg = (n: number) => Math.ceil(Math.log2(n) - 1e-12);

/** Merge sort's worst-case comparisons f(n) = f(⌈n/2⌉) + f(⌊n/2⌋) + n − 1, level by level. */
export function MergeSortCost() {
  const [n, setN] = useState(10);
  const levels: number[][] = [[n]];
  while (levels[levels.length - 1].some((s) => s > 1)) {
    const next: number[] = [];
    for (const s of levels[levels.length - 1]) {
      if (s > 1) next.push(Math.ceil(s / 2), Math.floor(s / 2));
      else next.push(s);
    }
    levels.push(next);
  }
  const L = clg(Math.max(n, 1));
  const closed = n * L - 2 ** L + 1;
  return (
    <Viz label="the cost of merge sort">
      <Controls>
        <Stepper label="n" value={n} min={1} max={40} onChange={setN} />
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>level</th>
            <th>list sizes</th>
            <th>merge cost</th>
          </tr>
        </thead>
        <tbody>
          {levels.map((lv, i) => (
            <tr key={i}>
              <td>{i}</td>
              <td className="mono-line">{lv.join(" ")}</td>
              <td>{lv.reduce((s, x) => s + (x > 1 ? x - 1 : 0), 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`Each list of size s > 1 is split into ⌈s/2⌉ and ⌊s/2⌋ and costs s − 1 comparisons to merge back. The total is f(${n}) = ${f(n)}. The closed form n⌈lg n⌉ − 2^⌈lg n⌉ + 1 with ⌈lg ${n}⌉ = ${L} gives ${n}·${L} − ${2 ** L} + 1 = ${closed}. The tree has ${levels.length - 1} level${levels.length === 2 ? "" : "s"} of splitting, which is ⌈lg n⌉.`}
      </Readout>
    </Viz>
  );
}
