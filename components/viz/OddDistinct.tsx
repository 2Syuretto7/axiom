"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** All partitions of n into parts from the allowed list, largest part first, with or without repetition. */
function partitions(n: number, parts: number[], repeat: boolean): number[][] {
  const out: number[][] = [];
  const go = (rest: number, maxIndex: number, acc: number[]) => {
    if (rest === 0) {
      out.push(acc.slice());
      return;
    }
    for (let i = maxIndex; i >= 0; i--) {
      const p = parts[i];
      if (p > rest) continue;
      acc.push(p);
      go(rest - p, repeat ? i : i - 1, acc);
      acc.pop();
    }
  };
  go(n, parts.length - 1, []);
  return out;
}

/** Glaisher's bijection: write the multiplicity of each odd part in binary and merge. */
function toDistinct(odd: number[]): number[] {
  const mult = new Map<number, number>();
  for (const p of odd) mult.set(p, (mult.get(p) ?? 0) + 1);
  const res: number[] = [];
  mult.forEach((m, p) => {
    for (let bit = 0; 1 << bit <= m; bit++) if (m & (1 << bit)) res.push(p * (1 << bit));
  });
  return res.sort((a, b) => b - a);
}

/** Rosen 8.4, exercises 53 to 57: partitions into odd parts and into distinct parts are equinumerous. */
export function OddDistinct() {
  const [n, setN] = useState(7);
  const odds: number[] = [];
  const all: number[] = [];
  for (let k = 1; k <= n; k++) {
    all.push(k);
    if (k % 2 === 1) odds.push(k);
  }
  const po = partitions(n, odds, true);
  const pd = partitions(n, all, false);
  return (
    <Viz label="odd parts and distinct parts">
      <Controls>
        <Stepper label="n" value={n} min={1} max={14} onChange={setN} />
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>into odd parts</th>
            <th>merge equal pairs</th>
          </tr>
        </thead>
        <tbody>
          {po.map((p, i) => (
            <tr key={i}>
              <td>{p.join(" + ")}</td>
              <td>{toDistinct(p).join(" + ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`p_o(${n}) = ${po.length} and p_d(${n}) = ${pd.length}. Each row turns a partition into odd parts into one into distinct parts: if the odd part p occurs m times, write m in binary, m = 2^a + 2^b + ⋯, and replace those copies by the parts 2^a·p, 2^b·p, …, which are all different. Every positive integer is uniquely an odd number times a power of 2, so this can be undone, and the right column lists every partition into distinct parts exactly once. The generating functions say the same: (1 + x)(1 + x²)(1 + x³)⋯ = 1/((1 − x)(1 − x³)(1 − x⁵)⋯).`}
      </Readout>
    </Viz>
  );
}
