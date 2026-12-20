"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const N = 10;

function pattern(kind: "cross" | "ring" | "steps"): number[][] {
  const A: number[][] = [];
  for (let i = 0; i < N; i++) {
    const row: number[] = [];
    for (let j = 0; j < N; j++) {
      let v = 0;
      if (kind === "cross") v = i === 4 || i === 5 || j === 4 || j === 5 ? 1 : 0;
      else if (kind === "ring") {
        const r = Math.hypot(i - 4.5, j - 4.5);
        v = r > 2.2 && r < 4.4 ? 1 : 0;
      } else v = j <= i ? 1 : 0;
      row.push(v);
    }
    A.push(row);
  }
  return A;
}

/** Cyclic Jacobi method for a real symmetric matrix: returns eigenvalues and orthonormal eigenvectors (as columns). */
function jacobi(S: number[][]): { vals: number[]; vecs: number[][] } {
  const n = S.length;
  const a = S.map((r) => r.slice());
  const V: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q];
    if (off < 1e-20) break;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) < 1e-15) continue;
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = a[k][p];
          const akq = a[k][q];
          a[k][p] = c * akp - s * akq;
          a[k][q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p][k];
          const aqk = a[q][k];
          a[p][k] = c * apk - s * aqk;
          a[q][k] = s * apk + c * aqk;
        }
        for (let k = 0; k < n; k++) {
          const vkp = V[k][p];
          const vkq = V[k][q];
          V[k][p] = c * vkp - s * vkq;
          V[k][q] = s * vkp + c * vkq;
        }
      }
  }
  return { vals: a.map((r, i) => r[i]), vecs: V };
}

function svd(A: number[][]) {
  const n = A.length;
  const AtA = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => A.reduce((acc, row) => acc + row[i] * row[j], 0)));
  const { vals, vecs } = jacobi(AtA);
  const order = vals.map((v, i) => [v, i] as const).sort((x, y) => y[0] - x[0]);
  const s = order.map(([v]) => Math.sqrt(Math.max(v, 0)));
  const e = order.map(([, i]) => vecs.map((row) => row[i]));
  const f = e.map((ek, k) => {
    if (s[k] < 1e-9) return new Array(n).fill(0);
    return A.map((row) => row.reduce((acc, x, j) => acc + x * ek[j], 0) / s[k]);
  });
  return { s, e, f };
}

function Grid({ M, label }: { M: number[][]; label: string }) {
  const cell = 16;
  return (
    <figure style={{ margin: 0, textAlign: "center" }}>
      <svg width={N * cell} height={N * cell} role="img" aria-label={label}>
        {M.map((row, i) =>
          row.map((v, j) => {
            const g = Math.max(0, Math.min(1, v));
            return <rect key={`${i}-${j}`} x={j * cell} y={i * cell} width={cell} height={cell} fill="currentColor" fillOpacity={0.08 + 0.92 * g} stroke="var(--canvas)" strokeWidth={0.5} />;
          }),
        )}
      </svg>
      <figcaption style={{ fontSize: "0.85em" }}>{label}</figcaption>
    </figure>
  );
}

/** Axler 7.92 (Eckart–Young): truncating the SVD after k terms gives the closest map of rank at most k, at operator-norm distance s_{k+1}. Shown on 10 by 10 pictures. */
export function LowRankApprox() {
  const [kind, setKind] = useState<"cross" | "ring" | "steps">("cross");
  const [k, setK] = useState(1);
  const A = pattern(kind);
  const { s, e, f } = svd(A);
  const rank = s.filter((x) => x > 1e-9).length;
  const Ak = A.map((_, i) => A.map((__, j) => s.slice(0, k).reduce((acc, sk, t) => acc + sk * f[t][i] * e[t][j], 0)));
  const opErr = k < N ? s[k] : 0;
  const frob = Math.sqrt(s.slice(k).reduce((acc, x) => acc + x * x, 0));

  return (
    <Viz label="Low-rank approximation by truncating the SVD">
      <Controls>
        <Choice label="picture" options={[{ value: "cross", label: "cross" }, { value: "ring", label: "ring" }, { value: "steps", label: "staircase" }]} value={kind} onChange={setKind} />
        <Stepper label="rank k" value={k} min={0} max={N} onChange={setK} />
      </Controls>
      <div style={{ display: "flex", gap: "1.5rem", justifyContent: "center", flexWrap: "wrap" }}>
        <Grid M={A} label={`A (rank ${rank})`} />
        <Grid M={Ak} label={`A_k, k = ${k}`} />
      </div>
      <Readout>
        Singular values of A: {s.map((x) => fmt(x)).join(", ")}. The truncation A_k = s₁f₁e₁* + ⋯ + s_k f_k e_k* has rank {Math.min(k, rank)}. Its distance from A in the operator norm is ‖A − A_k‖ = s_{k + 1} = {fmt(opErr)}, and no matrix of rank at most {k} comes closer. The sum-of-squares (Frobenius) error is {fmt(frob)}, the square root of the sum of the squares of the discarded singular values.
        {kind === "cross" ? " The cross has only two kinds of row, so it has rank 2 and two terms reproduce it exactly." : ""}
      </Readout>
    </Viz>
  );
}
