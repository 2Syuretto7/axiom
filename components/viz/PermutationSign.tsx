"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";

const MATRIX = [
  [2, 1, 0, 3],
  [1, 3, 2, 0],
  [0, 1, 4, 1],
  [1, 0, 1, 2],
];

function inversions(p: number[]): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) out.push([i, j]);
  return out;
}

/** Axler 9.31 to 9.38 and Hoffman and Kunze 5.3: a permutation drawn as strings from positions to values. Each crossing is an inversion; swapping two adjacent entries changes the number of crossings by exactly one, so the sign (−1)^(inversions) flips with every transposition. The readout shows the matching term of the Leibniz formula for a fixed 4 × 4 matrix. */
export function PermutationSign() {
  const [perm, setPerm] = useState([0, 1, 2, 3]);
  const n = perm.length;
  const inv = inversions(perm);
  const sign = inv.length % 2 === 0 ? 1 : -1;
  const swap = (i: number) => {
    const q = [...perm];
    [q[i], q[i + 1]] = [q[i + 1], q[i]];
    setPerm(q);
  };
  const W = 360;
  const H = 190;
  const xs = (k: number) => 50 + (k * (W - 100)) / (n - 1);
  const top = 40;
  const bottom = 150;
  const term = perm.map((pj, j) => MATRIX[pj][j]);
  const product = term.reduce((a, b) => a * b, 1);

  // Leibniz formula total, for the readout.
  let det = 0;
  const all: number[][] = [];
  const build = (prefix: number[]) => {
    if (prefix.length === n) {
      all.push(prefix);
      return;
    }
    for (let k = 0; k < n; k++) if (!prefix.includes(k)) build([...prefix, k]);
  };
  build([]);
  let nonzero = 0;
  for (const p of all) {
    const s = inversions(p).length % 2 === 0 ? 1 : -1;
    const t = p.reduce((a, pj, j) => a * MATRIX[pj][j], 1);
    if (t !== 0) nonzero++;
    det += s * t;
  }

  return (
    <Viz label="Inversions and the sign of a permutation">
      <Controls>
        {[0, 1, 2].map((i) => (
          <button key={i} type="button" className="viz-button" onClick={() => swap(i)} aria-label={`swap entries ${i + 1} and ${i + 2}`}>
            swap {i + 1} ↔ {i + 2}
          </button>
        ))}
        <button type="button" className="viz-button" onClick={() => setPerm([0, 1, 2, 3])}>
          reset
        </button>
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="strings from each position j to the value σ(j); crossings are inversions">
          <text x={10} y={top + 4} fontSize={12} fill="currentColor">
            j
          </text>
          <text x={4} y={bottom + 4} fontSize={12} fill="currentColor">
            σ(j)
          </text>
          {perm.map((v, j) => {
            const crossed = inv.some(([a, b]) => a === j || b === j);
            return (
              <line key={j} x1={xs(j)} y1={top + 8} x2={xs(v)} y2={bottom - 8} stroke={crossed ? "var(--error)" : "var(--link)"} strokeWidth={2.2} />
            );
          })}
          {Array.from({ length: n }, (_, k) => (
            <g key={k}>
              <circle cx={xs(k)} cy={top} r={11} fill="none" stroke="currentColor" />
              <text x={xs(k)} y={top + 4} fontSize={12} textAnchor="middle" fill="currentColor">
                {k + 1}
              </text>
              <circle cx={xs(k)} cy={bottom} r={11} fill="none" stroke="currentColor" />
              <text x={xs(k)} y={bottom + 4} fontSize={12} textAnchor="middle" fill="currentColor">
                {k + 1}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <Readout>
        σ = ({perm.map((v) => v + 1).join(", ")}) has {inv.length} inversion{inv.length === 1 ? "" : "s"}
        {inv.length > 0 ? `: the pairs ${inv.map(([a, b]) => `(${a + 1}, ${b + 1})`).join(", ")}` : ""}, so sign σ = {sign > 0 ? "+1" : "−1"}. Its term in the Leibniz formula for the matrix A = [[2, 1, 0, 3], [1, 3, 2, 0], [0, 1, 4, 1], [1, 0, 1, 2]] is sign σ · A
        <sub>σ(1),1</sub>A<sub>σ(2),2</sub>A<sub>σ(3),3</sub>A<sub>σ(4),4</sub> = {sign > 0 ? "" : "−"}
        {term.join(" · ")} = {sign * product}. Adding all 24 such terms ({nonzero} of them nonzero) gives det A = {det}.
      </Readout>
    </Viz>
  );
}
