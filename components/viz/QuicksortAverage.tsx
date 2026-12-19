"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Comparisons used by quicksort on n distinct keys, counting n + 1 for a partitioning stage of size n ≥ 1. */
function cost(n: number): number {
  if (n === 0) return 0;
  const left = Math.floor(Math.random() * n); // rank of the pivot is uniform on 0 … n − 1
  return n + 1 + cost(left) + cost(n - 1 - left);
}

const exact = (n: number) => {
  let h = 0;
  for (let k = 1; k <= n; k++) h += 1 / k;
  return 2 * (n + 1) * h - 2 * n;
};

/** Average comparisons of quicksort, by experiment and by the closed form 2(n + 1)H_n − 2n. */
export function QuicksortAverage() {
  const [n, setN] = useState(20);
  const [runs, setRuns] = useState<number[]>([]);
  const add = (k: number) => {
    const more: number[] = [];
    for (let i = 0; i < k; i++) more.push(cost(n));
    setRuns([...runs, ...more]);
  };
  const avg = runs.length ? runs.reduce((s, x) => s + x, 0) / runs.length : 0;
  const lo = runs.length ? Math.min(...runs) : 0;
  const hi = runs.length ? Math.max(...runs) : 0;
  const C = exact(n);
  return (
    <Viz label="the average cost of quicksort">
      <Controls>
        <Stepper
          label="keys n"
          value={n}
          min={1}
          max={200}
          onChange={(v) => {
            setN(v);
            setRuns([]);
          }}
        />
        <button type="button" className="viz-button" onClick={() => add(1)}>
          Sort one random list
        </button>
        <button type="button" className="viz-button" onClick={() => add(1000)}>
          Sort 1000 more
        </button>
      </Controls>
      <p className="mono-line">
        recurrence and closed form: C({n}) = 2({n}+1)H({n}) − 2·{n} = {C.toFixed(3)}
      </p>
      <Readout>
        {runs.length === 0
          ? `No lists sorted yet for n = ${n}. Each sort picks pivots at random and counts n + 1 comparisons for every partitioning stage of size n.`
          : `${runs.length} random list${runs.length === 1 ? "" : "s"} of ${n} keys: comparisons ranged from ${lo} to ${hi}, with average ${avg.toFixed(3)}. The recurrence predicts an average of exactly ${C.toFixed(3)}; the gap is ${(avg - C).toFixed(3)}.`}
      </Readout>
    </Viz>
  );
}
