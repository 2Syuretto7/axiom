"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const EXAMPLE = [8, 11, 9, 1, 4, 6, 12, 10, 5, 7];

/** A shuffle of 1..len, reproducible from the seed. */
function shuffled(len: number, seed: number): number[] {
  const a = Array.from({ length: len }, (_, i) => i + 1);
  let s = seed * 9301 + 49297;
  for (let i = len - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Rosen 6.2, Theorem 3: label each term with (longest increasing, longest decreasing) run starting there. */
export function MonotoneSubsequence() {
  const [n, setN] = useState(3);
  const [seed, setSeed] = useState(0);
  const len = n * n + 1;
  const a = seed === 0 && n === 3 ? EXAMPLE : shuffled(len, seed + 7 * n);
  const inc: number[] = new Array(len).fill(1);
  const dec: number[] = new Array(len).fill(1);
  for (let k = len - 1; k >= 0; k--) {
    for (let j = k + 1; j < len; j++) {
      if (a[j] > a[k]) inc[k] = Math.max(inc[k], inc[j] + 1);
      if (a[j] < a[k]) dec[k] = Math.max(dec[k], dec[j] + 1);
    }
  }
  const bestInc = Math.max(...inc);
  const bestDec = Math.max(...dec);
  const useInc = bestInc >= bestDec;
  const lab = useInc ? inc : dec;
  // follow one longest run from its start
  const path: number[] = [];
  let k = lab.indexOf(Math.max(...lab));
  path.push(k);
  while (lab[k] > 1) {
    const next = a.findIndex((v, j) => j > k && lab[j] === lab[k] - 1 && (useInc ? v > a[k] : v < a[k]));
    k = next;
    path.push(k);
  }
  const pairs = new Set(a.map((_, i) => `${inc[i]},${dec[i]}`));
  return (
    <Viz label="monotone subsequences">
      <Controls>
        <Stepper label="n" value={n} min={2} max={5} onChange={setN} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new sequence
        </button>
      </Controls>
      <div style={{ overflowX: "auto" }}>
        <table className="viz-table viz-table-tight">
          <tbody>
            <tr>
              <th>term</th>
              {a.map((v, i) => (
                <td key={i} className={path.includes(i) ? "hot" : undefined}>
                  {v}
                </td>
              ))}
            </tr>
            <tr>
              <th>i</th>
              {inc.map((v, i) => (
                <td key={i}>{v}</td>
              ))}
            </tr>
            <tr>
              <th>d</th>
              {dec.map((v, i) => (
                <td key={i}>{v}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <Readout>
        {`${len} = ${n}² + 1 distinct terms. Below each term, i is the length of the longest increasing subsequence starting there and d that of the longest decreasing one. The ${len} pairs (i, d) are all different (${pairs.size} distinct pairs), as the proof shows they must be, so they cannot all fit in the ${n * n} pairs with i, d ≤ ${n}. Here the longest increasing subsequence has length ${bestInc} and the longest decreasing one ${bestDec}; a longest ${useInc ? "increasing" : "decreasing"} one, ${path.map((j) => a[j]).join(", ")}, is highlighted.`}
      </Readout>
    </Viz>
  );
}
