"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

/** Burton's proof that φ is multiplicative: write 1, …, mn in n rows of m. Only φ(m) columns are prime to m, and each of them holds a complete residue system modulo n. */
export function PhiArray() {
  const [m, setM] = useState(4);
  const [n, setN] = useState(9);
  const g = gcd(m, n);
  const phi = (k: number) => Array.from({ length: k }, (_, i) => i + 1).filter((v) => gcd(v, k) === 1).length;
  let count = 0;
  const rows = Array.from({ length: n }, (_, q) =>
    Array.from({ length: m }, (_, r) => {
      const v = q * m + r + 1;
      const good = gcd(v, m * n) === 1;
      if (good) count++;
      return { v, good, col: gcd(r + 1, m) === 1 };
    }),
  );
  return (
    <Viz label="why φ is multiplicative">
      <Controls>
        <Stepper label="m" value={m} min={2} max={10} onChange={setM} />
        <Stepper label="n" value={n} min={2} max={12} onChange={setN} />
      </Controls>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <tbody>
            {rows.map((row, q) => (
              <tr key={q}>
                {row.map((c) => (
                  <td key={c.v} className={c.good ? "hot" : undefined} style={{ opacity: c.col ? 1 : 0.35 }}>
                    {c.v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {g === 1
          ? `Column r holds r, m + r, 2m + r, …; these are prime to ${m} exactly when r is, so only the φ(${m}) = ${phi(m)} bright columns matter. Each bright column has ${n} entries that are all different modulo ${n} (since gcd(${m}, ${n}) = 1), so exactly φ(${n}) = ${phi(n)} of them are prime to ${n}. Highlighted: ${count} = ${phi(m)} × ${phi(n)} = φ(${m * n}).`
          : `gcd(${m}, ${n}) = ${g}, so the entries of a column repeat modulo ${n} and the count breaks down: φ(${m * n}) = ${count}, but φ(${m})φ(${n}) = ${phi(m) * phi(n)}.`}
      </Readout>
    </Viz>
  );
}
