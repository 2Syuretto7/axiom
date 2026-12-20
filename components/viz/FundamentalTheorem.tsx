"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { q, qstr, rref, toQ, type Q } from "./linalg";

const PRESETS = {
  deriv: {
    label: "D on 𝒫₃",
    A: [
      [0, 1, 0, 0],
      [0, 0, 2, 0],
      [0, 0, 0, 3],
      [0, 0, 0, 0],
    ],
    basis: ["1", "x", "x²", "x³"],
    intro: "Differentiation on 𝒫₃(R), written in the basis 1, x, x², x³: a vector a₀ + a₁x + a₂x² + a₃x³ is the list (a₀, a₁, a₂, a₃).",
  },
  r4r3: {
    label: "a map R⁴ → R³",
    A: [
      [1, 2, 0, 1],
      [2, 4, 1, 3],
      [3, 6, 1, 4],
    ],
    basis: ["e₁", "e₂", "e₃", "e₄"],
    intro: "T(x) = Ax for a 3 × 4 matrix A whose third row is the sum of the first two.",
  },
  r3r3: {
    label: "rank one on R³",
    A: [
      [1, -1, 2],
      [2, -2, 4],
      [-1, 1, -2],
    ],
    basis: ["e₁", "e₂", "e₃"],
    intro: "T(x) = Ax with every column a multiple of (1, 2, −1).",
  },
} as const;
type Key = keyof typeof PRESETS;

const colOf = (M: Q[][], j: number) => M.map((r) => r[j]);
const vstr = (v: Q[]) => `(${v.map(qstr).join(", ")})`;

/** Axler 3.21 (the fundamental theorem of linear maps), Hoffman and Kunze 3.1 theorem 2, Halmos §50: a basis of null T, extended to a basis of V, has the images of the new vectors as a basis of range T. */
export function FundamentalTheorem() {
  const [key, setKey] = useState<Key>("deriv");
  const [step, setStep] = useState(0);
  const P = PRESETS[key];
  const A = toQ(P.A.map((r) => [...r]));
  const m = A.length;
  const n = A[0].length;
  const { R, pivotCols } = rref(A);
  const free = Array.from({ length: n }, (_, j) => j).filter((j) => !pivotCols.includes(j));
  // Null space basis: one vector per free column.
  const nullBasis: Q[][] = free.map((f) => {
    const v: Q[] = Array.from({ length: n }, () => q(0));
    v[f] = q(1);
    pivotCols.forEach((pc, i) => {
      v[pc] = q(-R[i][f].n, R[i][f].d);
    });
    return v;
  });
  // Extend by the standard vectors in the pivot columns: together with the null basis they are a basis of Fⁿ.
  const extension = pivotCols.map((pc) => Array.from({ length: n }, (_, j) => q(j === pc ? 1 : 0)));
  const images = pivotCols.map((pc) => colOf(A, pc));
  const name = (v: Q[]) => {
    const terms = v
      .map((c, j) => ({ c, b: P.basis[j] }))
      .filter(({ c }) => c.n !== 0)
      .map(({ c, b }, i) => {
        const s = qstr(c);
        const neg = s.startsWith("−");
        const mag = neg ? s.slice(1) : s;
        const coef = mag === "1" ? "" : mag;
        const sep = i === 0 ? (neg ? "−" : "") : neg ? " − " : " + ";
        return b === "1" ? `${sep}${mag}` : `${sep}${coef}${b}`;
      });
    return terms.length ? terms.join("") : "0";
  };

  const steps = [
    `${P.intro} Here dim V = ${n}.`,
    nullBasis.length
      ? `Step 1. A basis of null T: ${nullBasis.map(name).join(", ")}. So dim null T = ${nullBasis.length}.`
      : `Step 1. null T = {0}, with the empty basis, so dim null T = 0.`,
    `Step 2. Extend it to a basis of V by adding ${extension.map(name).join(", ")}. That is ${extension.length} new vector${extension.length === 1 ? "" : "s"}, and ${nullBasis.length} + ${extension.length} = ${n}.`,
    `Step 3. Apply T to the new vectors: ${extension.map((e, i) => `T(${name(e)}) = ${vstr(images[i])}`).join(", ")}. The null-space vectors go to 0, so these ${images.length} images span range T; and they are independent, because a combination of the new vectors that T kills would lie in null T. So dim range T = ${images.length}.`,
    `Conclusion: dim V = dim null T + dim range T, that is ${n} = ${nullBasis.length} + ${images.length}. The range sits in a space of dimension ${m}.`,
  ];
  const shown = Math.min(step, steps.length - 1);

  return (
    <Viz label="The fundamental theorem of linear maps">
      <Controls>
        <Choice
          label="map"
          value={key}
          onChange={(v: Key) => {
            setKey(v);
            setStep(0);
          }}
          options={(Object.keys(PRESETS) as Key[]).map((v) => ({ value: v, label: PRESETS[v].label }))}
        />
      </Controls>
      <Controls>
        <button type="button" className="choice-option" disabled={shown === 0} onClick={() => setStep(shown - 1)}>
          Back
        </button>
        <button type="button" className="choice-option" disabled={shown === steps.length - 1} onClick={() => setStep(shown + 1)}>
          Next step
        </button>
      </Controls>
      <p className="mono-line" style={{ textAlign: "center" }}>
        dim V = {n} · dim null T = {shown >= 1 ? nullBasis.length : "?"} · dim range T = {shown >= 3 ? images.length : "?"}
      </p>
      <div style={{ display: "flex", gap: 4, justifyContent: "center", margin: "8px 0" }} aria-hidden>
        {Array.from({ length: n }, (_, j) => (
          <div
            key={j}
            style={{
              width: 40,
              height: 18,
              border: "1px solid currentColor",
              background: shown >= 1 && j < nullBasis.length ? "var(--error)" : shown >= 2 && j >= nullBasis.length ? "var(--link)" : "transparent",
              opacity: 0.7,
            }}
          />
        ))}
      </div>
      <Readout>{steps[shown]}</Readout>
    </Viz>
  );
}
