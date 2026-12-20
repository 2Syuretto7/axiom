"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { q, qadd, qmul, qneg, qstr, qzero, rref, type Q } from "./linalg";

const PRESETS = {
  jordan: { label: "[[2,1,0],[0,2,0],[0,0,3]]", A: [[2, 1, 0], [0, 2, 0], [0, 0, 3]] },
  companion: { label: "companion of (x−1)(x−2)(x−3)", A: [[0, 0, 6], [1, 0, -11], [0, 1, 6]] },
  ones: { label: "all ones", A: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] },
  rotation: { label: "quarter turn ⊕ 2", A: [[0, -1, 0], [1, 0, 0], [0, 0, 2]] },
} as const;
type Key = keyof typeof PRESETS;

const apply = (A: readonly (readonly number[])[], v: Q[]): Q[] => A.map((row) => row.reduce((s, a, j) => qadd(s, qmul(q(a), v[j])), q(0)));
const vec = (v: Q[]) => `(${v.map(qstr).join(", ")})`;

function polyStr(c: Q[]): string {
  // c[k] is the coefficient of x^k; the leading coefficient is 1.
  const parts: string[] = [];
  for (let k = c.length - 1; k >= 0; k--) {
    if (qzero(c[k])) continue;
    const neg = c[k].n < 0;
    const mag = qstr(neg ? qneg(c[k]) : c[k]);
    const coef = k > 0 && mag === "1" ? "" : mag;
    const mono = k === 0 ? "" : k === 1 ? "x" : `x${["", "", "²", "³", "⁴"][k]}`;
    parts.push(`${neg ? "−" : "+"} ${coef}${mono}`);
  }
  const s = parts.join(" ");
  return s.startsWith("+ ") ? s.slice(2) : "−" + s.slice(2);
}

/** Axler 5.19 and 5.22: v, Tv, T²v, … must become dependent; the first dependence gives a monic p with p(T)v = 0, and each zero λ of p is an eigenvalue, with eigenvector q(T)v where p = (x − λ)q. */
export function KrylovEigen() {
  const [key, setKey] = useState<Key>("companion");
  const [v, setV] = useState([1, 0, 0]);
  const A = PRESETS[key].A;
  const v0 = v.map((x) => q(x));
  const isZero = v.every((x) => x === 0);

  // Krylov vectors and the first dependence.
  const K: Q[][] = [v0];
  let coeffs: Q[] | null = null;
  if (!isZero) {
    for (let m = 1; m <= 3; m++) {
      const next = apply(A, K[m - 1]);
      const aug = [0, 1, 2].map((i) => [...K.map((col) => col[i]), next[i]]);
      const { R, pivotCols } = rref(aug);
      if (!pivotCols.includes(m)) {
        // next = Σ c_j K_j, so p = x^m − Σ c_j x^j.
        coeffs = [...Array.from({ length: m }, (_, j) => qneg(R[j][m])), q(1)];
        K.push(next);
        break;
      }
      K.push(next);
    }
  }
  const m = coeffs ? coeffs.length - 1 : 0;

  // Integer zeros of p, and for each the eigenvector q(T)v with p = (x − λ)q.
  const zeros: { lam: number; u: Q[] }[] = [];
  // What is left of p after dividing out every integer zero, with multiplicity.
  let residual: Q[] = coeffs ? coeffs.slice() : [];
  const divide = (c: Q[], lam: number): { quot: Q[]; rem: Q } => {
    const quot: Q[] = new Array(c.length - 1).fill(q(0));
    let carry = q(0);
    for (let k = c.length - 1; k >= 1; k--) {
      carry = qadd(c[k], qmul(q(lam), carry));
      quot[k - 1] = carry;
    }
    return { quot, rem: qadd(c[0], qmul(q(lam), carry)) };
  };
  if (coeffs) {
    for (let lam = -6; lam <= 6; lam++) {
      for (;;) {
        if (residual.length < 2) break;
        const { quot, rem } = divide(residual, lam);
        if (!qzero(rem)) break;
        residual = quot;
      }
    }
  }
  if (coeffs) {
    for (let lam = -6; lam <= 6; lam++) {
      // Synthetic division by (x − lam).
      const quot: Q[] = new Array(m).fill(q(0));
      let carry = q(0);
      for (let k = m; k >= 1; k--) {
        carry = qadd(coeffs[k], qmul(q(lam), carry));
        quot[k - 1] = carry;
      }
      const rem = qadd(coeffs[0], qmul(q(lam), carry));
      if (!qzero(rem)) continue;
      // u = Σ quot[k] T^k v.
      let u = [q(0), q(0), q(0)];
      quot.forEach((c, k) => {
        u = u.map((x, i) => qadd(x, qmul(c, K[k][i])));
      });
      zeros.push({ lam, u });
    }
  }
  const setEntry = (i: number) => (x: number) => setV((old) => old.map((y, k) => (k === i ? x : y)));

  return (
    <Viz label="Eigenvalues from the first dependence among v, Tv, T²v, …">
      <Controls>
        <Choice label="operator" options={(Object.keys(PRESETS) as Key[]).map((k) => ({ value: k, label: PRESETS[k].label }))} value={key} onChange={setKey} />
      </Controls>
      <Controls>
        <Stepper label="v₁" value={v[0]} min={-2} max={2} onChange={setEntry(0)} />
        <Stepper label="v₂" value={v[1]} min={-2} max={2} onChange={setEntry(1)} />
        <Stepper label="v₃" value={v[2]} min={-2} max={2} onChange={setEntry(2)} />
      </Controls>
      <Readout>
        {isZero ? (
          <>Choose a non-zero vector v.</>
        ) : (
          <>
            {K.map((w, k) => (
              <span key={k}>
                {k === 0 ? "v" : k === 1 ? "Tv" : `T${k === 2 ? "²" : "³"}v`} = {vec(w)}
                {k < K.length - 1 ? "; " : ". "}
              </span>
            ))}
            The first {m} of these are independent and the next is a combination of them, so p(T)v = 0 for the monic polynomial p(x) = {coeffs ? polyStr(coeffs) : ""} of degree {m}.{" "}
            {zeros.length > 0 ? (
              <>
                {zeros.map((z) => (
                  <span key={z.lam}>
                    p({z.lam}) = 0, so p = (x − {z.lam})q and u = q(T)v = {vec(z.u)} is non-zero (q has degree {m - 1} &lt; {m}) with (T − {z.lam}I)u = p(T)v = 0: {z.lam} is an eigenvalue and u an eigenvector.{" "}
                  </span>
                ))}
              </>
            ) : null}
            {residual.length > 1 ? <>After dividing out these zeros, the factor {polyStr(residual)} remains; it has no integer zeros. For the quarter turn it is x² + 1, whose zeros ±i are eigenvalues over C but give nothing over R.</> : null}
          </>
        )}
      </Readout>
    </Viz>
  );
}
