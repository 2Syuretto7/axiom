"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Key = "diag" | "shear" | "swap" | "rot";

const PRESETS: Record<Key, { label: string; m: number[][]; eig: string[] }> = {
  diag: { label: "diag(2, 3)", m: [[2, 0], [0, 3]], eig: ["2", "3"] },
  shear: { label: "shear", m: [[1, 1], [0, 1]], eig: ["1", "1"] },
  swap: { label: "swap", m: [[0, 1], [1, 0]], eig: ["1", "−1"] },
  rot: { label: "quarter turn", m: [[0, -1], [1, 0]], eig: ["i", "−i"] },
};

const OPTIONS = (Object.keys(PRESETS) as Key[]).map((k) => ({ value: k, label: PRESETS[k].label }));

function mulEig(a: string, b: string): string {
  const val = (s: string): [number, number] => {
    if (s === "i") return [0, 1];
    if (s === "−i") return [0, -1];
    return [Number(s.replace("−", "-")), 0];
  };
  const [ar, ai] = val(a);
  const [br, bi] = val(b);
  const re = ar * br - ai * bi;
  const im = ar * bi + ai * br;
  const r = re === 0 ? "" : String(re).replace("-", "−");
  if (im === 0) return re === 0 ? "0" : r;
  const iPart = im === 1 ? "i" : im === -1 ? "−i" : `${String(im).replace("-", "−")}i`;
  if (re === 0) return iPart;
  return `${r} ${im > 0 ? "+" : "−"} ${iPart.replace("−", "")}`;
}

/** Halmos 52 (tensor products of transformations) and Axler exercises 9D.9 to 9D.11: the matrix of S ⊗ T in the basis e_j ⊗ f_k is the Kronecker product, the block matrix whose (j, l) block is S_jl T. Its trace, determinant and eigenvalues are tr S tr T, (det S)^m (det T)^n and the products λ_j μ_k. */
export function KroneckerProduct() {
  const [a, setA] = useState<Key>("diag");
  const [b, setB] = useState<Key>("shear");
  const A = PRESETS[a].m;
  const B = PRESETS[b].m;
  const K: number[][] = Array.from({ length: 4 }, (_, r) =>
    Array.from({ length: 4 }, (_, c) => A[Math.floor(r / 2)][Math.floor(c / 2)] * B[r % 2][c % 2]),
  );
  const tr = (M: number[][]) => M.reduce((s, row, i) => s + row[i], 0);
  const det2 = (M: number[][]) => M[0][0] * M[1][1] - M[0][1] * M[1][0];
  const eigs = PRESETS[a].eig.flatMap((x) => PRESETS[b].eig.map((y) => mulEig(x, y)));
  const cell = 46;
  const pad = 8;
  const size = 4 * cell + 2 * pad;
  const shade = ["var(--link)", "var(--success)", "var(--error)", "currentColor"];

  return (
    <Viz label="The Kronecker product: the matrix of S ⊗ T">
      <Controls>
        <Choice label="S" value={a} onChange={setA} options={OPTIONS} />
        <Choice label="T" value={b} onChange={setB} options={OPTIONS} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="the 4 by 4 matrix of S ⊗ T, drawn as four 2 by 2 blocks S_jl T">
          {[0, 1].flatMap((bj) =>
            [0, 1].map((bl) => (
              <rect
                key={`${bj}${bl}`}
                x={pad + bl * 2 * cell + 2}
                y={pad + bj * 2 * cell + 2}
                width={2 * cell - 4}
                height={2 * cell - 4}
                fill={shade[2 * bj + bl]}
                opacity={A[bj][bl] === 0 ? 0.04 : 0.14}
                stroke={shade[2 * bj + bl]}
                rx={6}
              />
            )),
          )}
          {K.flatMap((row, r) =>
            row.map((v, c) => (
              <text key={`${r}${c}`} x={pad + c * cell + cell / 2} y={pad + r * cell + cell / 2 + 5} textAnchor="middle" fontSize={15} fill="currentColor" opacity={v === 0 ? 0.35 : 1}>
                {String(v).replace("-", "−")}
              </text>
            )),
          )}
        </svg>
      </div>
      <Readout>
        S = [[{A[0].join(", ")}], [{A[1].join(", ")}]] and T = [[{B[0].join(", ")}], [{B[1].join(", ")}]]. In the basis e₁⊗f₁, e₁⊗f₂, e₂⊗f₁, e₂⊗f₂ the matrix of S ⊗ T is the 4 × 4 array above; its (j, l) block is S<sub>jl</sub>T. Trace {tr(K)} = tr S · tr T = {tr(A)} · {tr(B)}. Determinant {String(det2(A) ** 2 * det2(B) ** 2)} = (det S)² (det T)² = ({det2(A)})² · ({det2(B)})². Eigenvalues: the products λμ of an eigenvalue of S and one of T, namely {eigs.join(", ")}.
      </Readout>
    </Viz>
  );
}
