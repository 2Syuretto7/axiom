"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));

/** The permutation of {1, ..., k} with the given lexicographic index. */
function nth(k: number, idx: number): number[] {
  const pool = Array.from({ length: k }, (_, i) => i + 1);
  const out: number[] = [];
  let r = idx;
  for (let j = k; j >= 1; j--) {
    const f = fact(j - 1);
    const q = Math.floor(r / f);
    r -= q * f;
    out.push(pool.splice(q, 1)[0]);
  }
  return out;
}

/** Munkres section 27 (Lemmas 27.1 and 27.2): the sign of a permutation σ is (−1) to the number of inversions, the pairs i < j with σ(i) > σ(j). Drawing i on the top row joined to σ(i) on the bottom row, inversions are exactly the crossings. Sorting by adjacent swaps (elementary permutations) removes one crossing at a time, so σ is a composite of as many elementary permutations as it has inversions, and any such composite has the same parity. */
export function PermutationCrossings() {
  const [k, setK] = useState(4);
  const [idx, setIdx] = useState(9);
  const n = fact(k);
  const i0 = Math.min(idx, n - 1);
  const s = nth(k, i0);
  const inv: [number, number][] = [];
  for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) if (s[i] > s[j]) inv.push([i + 1, j + 1]);
  // bubble sort the list of values, recording the elementary swaps used
  const a = [...s];
  const swaps: number[] = [];
  for (let pass = 0; pass < k; pass++)
    for (let i = 0; i < k - 1; i++)
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        swaps.push(i + 1);
      }
  const W = 420;
  const H = 180;
  const x = (i: number) => 40 + ((W - 80) * (i - 1)) / (k - 1);
  const sign = inv.length % 2 === 0 ? "+1 (even)" : "−1 (odd)";
  const setKk = (v: number) => {
    setK(v);
    setIdx((t) => Math.min(t, fact(v) - 1));
  };
  return (
    <Viz label="Inversions of a permutation as crossings">
      <Controls>
        <Stepper label="k" value={k} min={2} max={6} step={1} onChange={setKk} />
        <Stepper label="permutation number" value={i0} min={0} max={n - 1} step={1} onChange={setIdx} format={(v) => `${v + 1} of ${n}`} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Lines from i on the top row to σ(i) on the bottom row for σ = (${s.join(", ")}); they cross ${inv.length} times.`} style={{ width: "100%", maxWidth: W }}>
        {s.map((v, i) => (
          <line key={i} x1={x(i + 1)} y1={36} x2={x(v)} y2={H - 36} stroke="var(--link)" strokeWidth={2.2} />
        ))}
        {Array.from({ length: k }, (_, i) => (
          <g key={i}>
            <circle cx={x(i + 1)} cy={36} r={5} fill="currentColor" />
            <circle cx={x(i + 1)} cy={H - 36} r={5} fill="currentColor" />
            <text x={x(i + 1)} y={20} fontSize={14} textAnchor="middle" fill="currentColor">{i + 1}</text>
            <text x={x(i + 1)} y={H - 12} fontSize={14} textAnchor="middle" fill="currentColor">{i + 1}</text>
          </g>
        ))}
      </svg>
      <Readout>
        {`σ = (σ(1), …, σ(${k})) = (${s.join(", ")}). Inversions, the pairs i < j with σ(i) > σ(j): ${inv.length ? inv.map(([i, j]) => `(${i}, ${j})`).join(", ") : "none"}; there are ${inv.length}, one for each crossing, so sgn σ = ${sign}. Sorting the bottom labels by adjacent swaps uses ${swaps.length} swap${swaps.length === 1 ? "" : "s"}${swaps.length ? ` (at positions ${swaps.join(", ")})` : ""}, each removing exactly one crossing.`}
      </Readout>
    </Viz>
  );
}
