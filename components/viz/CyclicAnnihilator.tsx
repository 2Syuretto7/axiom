"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const PRESETS = {
  hk: { label: "Hoffman–Kunze 7.2, Example 3", A: [[5, -6, -6], [-1, 4, 2], [3, -6, -4]], min: "(x − 1)(x − 2)" },
  jordan: { label: "J₃(2)", A: [[2, 1, 0], [0, 2, 1], [0, 0, 2]], min: "(x − 2)³" },
  rot: { label: "quarter turn ⊕ (1)", A: [[0, -1, 0], [1, 0, 0], [0, 0, 1]], min: "(x² + 1)(x − 1)" },
} as const;
type Key = keyof typeof PRESETS;

function apply(A: readonly (readonly number[])[], v: number[]): number[] {
  return A.map((row) => row.reduce((s, a, j) => s + a * v[j], 0));
}

/** Solve for c with sum_j c_j cols[j] = target, by Gaussian elimination; returns null if inconsistent. */
function solve(cols: number[][], target: number[]): number[] | null {
  const m = target.length;
  const k = cols.length;
  const M = Array.from({ length: m }, (_, i) => [...cols.map((c) => c[i]), target[i]]);
  const piv: number[] = [];
  let r = 0;
  for (let c = 0; c < k && r < m; c++) {
    let best = r;
    for (let i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[best][c])) best = i;
    if (Math.abs(M[best][c]) < 1e-9) continue;
    [M[r], M[best]] = [M[best], M[r]];
    for (let i = 0; i < m; i++) {
      if (i === r) continue;
      const f = M[i][c] / M[r][c];
      for (let j = c; j <= k; j++) M[i][j] -= f * M[r][j];
    }
    piv.push(c);
    r++;
  }
  for (let i = r; i < m; i++) if (Math.abs(M[i][k]) > 1e-9) return null;
  const sol = new Array(k).fill(0);
  piv.forEach((c, i) => (sol[c] = M[i][k] / M[i][c]));
  return sol;
}

function poly(coeffs: number[]): string {
  // coeffs[j] is the coefficient of x^j; leading coefficient 1 at the end
  const deg = coeffs.length - 1;
  const sup = ["", "", "²", "³"];
  let s = deg === 0 ? "1" : `x${sup[deg]}`;
  for (let j = deg - 1; j >= 0; j--) {
    const c = coeffs[j];
    if (Math.abs(c) < 1e-9) continue;
    const mag = fmt(Math.abs(c));
    const term = j === 0 ? mag : `${mag === "1" ? "" : mag}x${sup[j]}`;
    s += c < 0 ? ` − ${term}` : ` + ${term}`;
  }
  return s;
}

/** Hoffman and Kunze 7.1 (cyclic subspaces and annihilators): the vectors v, Tv, T²v, … are independent up to the degree k of the T-annihilator of v, which is dim Z(v; T); the first dependence gives the annihilator. */
export function CyclicAnnihilator() {
  const [key, setKey] = useState<Key>("hk");
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0);
  const A = PRESETS[key].A;
  const v = [a, b, c];
  const zero = a === 0 && b === 0 && c === 0;

  const krylov: number[][] = [v];
  let coeffs: number[] | null = null;
  if (!zero) {
    for (let k = 1; k <= 3; k++) {
      const next = apply(A, krylov[k - 1]);
      const sol = solve(krylov, next);
      if (sol) {
        coeffs = [...sol.map((s) => -s), 1];
        krylov.push(next);
        break;
      }
      krylov.push(next);
    }
  }
  const dim = coeffs ? coeffs.length - 1 : 0;

  return (
    <Viz label="The cyclic subspace and annihilator of a vector">
      <Controls>
        <Choice label="operator" options={(Object.keys(PRESETS) as Key[]).map((x) => ({ value: x, label: PRESETS[x].label }))} value={key} onChange={setKey} />
      </Controls>
      <Controls>
        <Stepper label="v₁" value={a} min={-2} max={2} onChange={setA} />
        <Stepper label="v₂" value={b} min={-2} max={2} onChange={setB} />
        <Stepper label="v₃" value={c} min={-2} max={2} onChange={setC} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center", fontFamily: "var(--font-mono, monospace)", fontSize: 14 }}>
        <div>
          <div style={{ color: "var(--ink-faint)" }}>T</div>
          {A.map((row, i) => (
            <div key={i}>[ {row.map((x) => fmt(x).padStart(3, " ")).join(" ")} ]</div>
          ))}
        </div>
        {!zero &&
          krylov.map((w, j) => (
            <div key={j} style={{ color: j === krylov.length - 1 ? "var(--error)" : "var(--link)" }}>
              <div style={{ color: "var(--ink-faint)" }}>{j === 0 ? "v" : j === 1 ? "Tv" : `T${["", "", "²", "³"][j]}v`}</div>
              {w.map((x, i) => (
                <div key={i}>{fmt(x).padStart(4, " ")}</div>
              ))}
            </div>
          ))}
      </div>
      <Readout>
        {zero ? (
          <>The zero vector generates the zero subspace, and its annihilator is the polynomial 1.</>
        ) : (
          <>
            The blue vectors are independent and the red one is the first that depends on those before it, so Z(v; T) has dimension {dim} and basis{" "}
            {dim === 1 ? "v" : dim === 2 ? "v, Tv" : "v, Tv, T²v"}. Writing the dependence as p(T)v = 0 gives the T-annihilator p = {coeffs ? poly(coeffs) : ""}, of degree {dim}. It divides the minimal polynomial {PRESETS[key].min}
            {dim === 3 ? ", so v is a cyclic vector and the minimal polynomial is also the characteristic polynomial." : ". Try other vectors: every annihilator divides the minimal polynomial, and some vector always has the whole minimal polynomial as its annihilator."}
          </>
        )}
      </Readout>
    </Viz>
  );
}
