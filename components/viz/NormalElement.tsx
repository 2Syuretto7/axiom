"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { sup } from "./poly";

const modulus: Record<number, number> = { 2: 0b111, 3: 0b1011, 4: 0b10011, 5: 0b100101, 6: 0b1000011 };
const times = (a: number, b: number, n: number) => {
  let r = 0;
  for (let x = a, y = b; y; y >>= 1) {
    if (y & 1) r ^= x;
    x <<= 1;
    if (x >> n) x ^= modulus[n];
  }
  return r;
};
const orbit = (a: number, n: number) => {
  const out = [a];
  while (out.length < n) out.push(times(out[out.length - 1], out[out.length - 1], n));
  return out;
};
const rank = (rows: number[]) => {
  const basis: number[] = [];
  for (let v of rows) {
    for (const b of basis) v = Math.min(v, v ^ b);
    if (v) basis.push(v);
  }
  return basis.length;
};
const show = (a: number) =>
  a === 0
    ? "0"
    : Array.from({ length: 6 }, (_, i) => 5 - i)
        .filter((i) => (a >> i) & 1)
        .map((i) => (i === 0 ? "1" : i === 1 ? "α" : `α${sup(i)}`))
        .join(" + ");

/** The conjugates of an element of 𝔽_{2^n} over 𝔽₂ in coordinates, and whether they form a basis. */
export function NormalElement() {
  const [n, setN] = useState(3);
  const [k, setK] = useState(3);
  const x = Math.min(k, 2 ** n - 1);
  const rows = orbit(x, n);
  const r = rank(rows);
  let normal = 0;
  for (let a = 1; a < 2 ** n; a++) if (rank(orbit(a, n)) === n) normal++;
  const trace = rows.reduce((s, v) => s ^ v, 0);
  return (
    <Viz label="looking for a normal element">
      <Controls>
        <Stepper label="degree n" value={n} min={2} max={6} onChange={setN} />
        <Stepper label="element" value={x} min={1} max={2 ** n - 1} onChange={setK} format={(v) => show(v)} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center", overflowX: "auto" }}>
        <svg viewBox={`0 0 ${90 + 34 * n} ${34 * n + 34}`} role="img" aria-label="coordinates of the conjugates" style={{ width: "100%", maxWidth: 90 + 34 * n }}>
          {Array.from({ length: n }, (_, j) => (
            <text key={j} x={76 + 34 * j + 16} y={20} fontSize={13} textAnchor="middle" fill="currentColor" opacity={0.7}>
              {j === 0 ? "1" : j === 1 ? "α" : `α${sup(j)}`}
            </text>
          ))}
          {rows.map((v, i) => (
            <g key={i}>
              <text x={66} y={34 * i + 50} fontSize={13} textAnchor="end" fill="currentColor">
                {i === 0 ? "x" : `x${sup(2 ** i)}`}
              </text>
              {Array.from({ length: n }, (_, j) => (
                <rect key={j} x={76 + 34 * j} y={34 * i + 30} width={30} height={30} rx={3} fill={(v >> j) & 1 ? "var(--link)" : "none"} stroke="currentColor" strokeOpacity={0.35} />
              ))}
            </g>
          ))}
        </svg>
      </div>
      <Readout>
        x = {show(x)} in 𝔽{["", "", "₄", "₈", "₁₆", "₃₂", "₆₄"][n]}. The rows are its conjugates, and they have rank {r}: {r === n ? "a normal basis." : `dependent, so x is not normal${trace === 0 ? " (their sum, the trace, is 0)" : ""}.`} Of the {2 ** n - 1} non-zero elements {normal} are normal, in {normal / n} orbit
        {normal === n ? "" : "s"}.
      </Readout>
    </Viz>
  );
}
