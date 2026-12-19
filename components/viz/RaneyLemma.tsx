"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** A small deterministic generator, so that the page renders the same sequence until asked for a new one. */
function shuffled(n: number, seed: number): number[] {
  const arr: number[] = [];
  for (let i = 0; i < n + 1; i++) arr.push(1);
  for (let i = 0; i < n; i++) arr.push(-1);
  let s = (seed * 48271 + 11) % 2147483647;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 48271) % 2147483647;
    const j = s % (i + 1);
    const t = arr[i];
    arr[i] = arr[j];
    arr[j] = t;
  }
  return arr;
}

const binom = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};

/** Concrete Mathematics 7.5: exactly one cyclic shift of a ±1 sequence with sum +1 has all partial sums positive. */
export function RaneyLemma() {
  const [n, setN] = useState(3);
  const [seed, setSeed] = useState(1);
  const seq = shuffled(n, seed);
  const m = seq.length;
  const shifts = seq.map((_, i) => [...seq.slice(i), ...seq.slice(0, i)]);
  const partial = (s: number[]) => {
    const out: number[] = [];
    let t = 0;
    for (const x of s) {
      t += x;
      out.push(t);
    }
    return out;
  };
  const W = 18;
  const H = 12;
  return (
    <Viz label="Raney's lemma">
      <Controls>
        <Stepper label="n" value={n} min={1} max={6} onChange={setN} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new sequence
        </button>
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>shift</th>
            <th>sequence</th>
            <th>partial sums</th>
          </tr>
        </thead>
        <tbody>
          {shifts.map((s, i) => {
            const p = partial(s);
            let ok = true;
            for (const v of p) if (v <= 0) ok = false;
            const lo = Math.min(0, ...p);
            const hi = Math.max(...p);
            const pts = [`0,${(hi - 0) * H + 4}`];
            p.forEach((v, k) => pts.push(`${(k + 1) * W},${(hi - v) * H + 4}`));
            return (
              <tr key={i} className={ok ? "hot" : ""}>
                <td>{i}</td>
                <td className="mono-line">{s.map((x) => (x > 0 ? "+" : "−")).join("")}</td>
                <td>
                  <svg width={m * W + 4} height={(hi - lo) * H + 8} aria-label={`partial sums of shift ${i}`}>
                    <line x1={0} x2={m * W} y1={hi * H + 4} y2={hi * H + 4} stroke="currentColor" strokeOpacity={0.4} strokeDasharray="3 3" />
                    <polyline points={pts.join(" ")} fill="none" stroke={ok ? "var(--link)" : "currentColor"} strokeWidth={ok ? 2 : 1} />
                  </svg>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <Readout>
        {`This sequence has ${n + 1} plus signs and ${n} minus signs, so its sum is +1, and exactly one of its ${m} cyclic shifts (highlighted) keeps every partial sum above the dashed zero line. There are C(${m}, ${n}) = ${binom(m, n)} such sequences, and grouping them into families of ${m} shifts leaves ${binom(m, n)}/${m} = ${binom(m, n) / m} with all partial sums positive. Dropping the first +1 of each leaves a mountain range of width ${2 * n}, so the Catalan number C${n} = ${binom(m, n) / m}.`}
      </Readout>
    </Viz>
  );
}
