"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** Munkres section 2, Theorem 2.14: the entries of A⁻¹ are (−1)^(i+j) det A_ji / det A, rational functions of the entries of A. For A(t) = [[1, 2], [1, t]] they are continuous wherever det A = t − 2 is not zero, and blow up as t → 2. */
export function InverseEntries() {
  const [t10, setT10] = useState(40);
  const t = t10 / 10;
  const det = t - 2;
  const entries = [
    { name: "b₁₁ = t/(t − 2)", f: (s: number) => s / (s - 2), color: "var(--link)" },
    { name: "b₁₂ = −2/(t − 2)", f: (s: number) => -2 / (s - 2), color: "var(--error)" },
    { name: "b₂₁ = −1/(t − 2)", f: (s: number) => -1 / (s - 2), color: "currentColor" },
  ];
  return (
    <Viz label="Inverting is continuous, until the determinant vanishes">
      <Controls>
        <Stepper label="t" value={t10} min={-20} max={60} onChange={setT10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-2} xmax={6} ymin={-6} ymax={6} width={460} height={300} label={`Three entries of the inverse of the matrix with rows (1, 2) and (1, t), as functions of t, with t = ${fmt(t, 1)} marked.`}>
        {(s) => (
          <>
            {entries.map((e) => (
              <path key={e.name} d={curve(e.f, -2, 6, s, 400, 50, 3)} fill="none" stroke={e.color} strokeWidth={1.5} />
            ))}
            <line x1={s.x(t)} y1={s.y(-6)} x2={s.x(t)} y2={s.y(6)} stroke="currentColor" strokeDasharray="3 4" opacity={0.6} />
          </>
        )}
      </Plot>
      <Readout>
        {det === 0
          ? "At t = 2 the determinant is 0: the rows (1, 2) and (1, 2) are equal, and there is no inverse."
          : `det A = ${fmt(det, 2)}. A⁻¹ has rows (${fmt(t / det, 3)}, ${fmt(-2 / det, 3)}) and (${fmt(-1 / det, 3)}, ${fmt(1 / det, 3)}). Each entry is a cofactor divided by det A, so it moves continuously with t, and grows without bound as t approaches 2.`}
      </Readout>
    </Viz>
  );
}
