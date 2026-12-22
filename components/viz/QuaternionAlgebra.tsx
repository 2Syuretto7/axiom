"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { mod } from "./gfp";

const m = (n: number) => String(n).replace("-", "−");
const legendre = (a: number, p: number) => {
  const r = mod(a, p);
  for (let x = 1; x < p; x++) if ((x * x) % p === r) return 1;
  return -1;
};
const val = (a: number, p: number): [number, number] => {
  let k = 0;
  while (a % p === 0) {
    a /= p;
    k++;
  }
  return [k, a];
};
/** The Hilbert symbol: 1 if x² − ay² = b is solvable in the p-adic numbers, −1 if not. */
const symbol = (a: number, b: number, p: number) => {
  const [i, u] = val(a, p);
  const [j, v] = val(b, p);
  if (p === 2) {
    const eps = (n: number) => (mod(n, 4) === 3 ? 1 : 0);
    const om = (n: number) => ([3, 5].includes(mod(n, 8)) ? 1 : 0);
    return (eps(u) * eps(v) + i * om(v) + j * om(u)) % 2 ? -1 : 1;
  }
  const s = i % 2 && j % 2 && p % 4 === 3 ? -1 : 1;
  return s * (j % 2 ? legendre(u, p) : 1) * (i % 2 ? legendre(v, p) : 1);
};
const solve = (a: number, b: number) => {
  for (let z = 1; z <= 60; z++)
    for (let y = 0; y <= 120; y++) {
      const q = b * z * z + a * y * y;
      if (q < 0) continue;
      const x = Math.round(Math.sqrt(q));
      if (x * x === q) return [x, y, z];
    }
  return null;
};
const frac = (x: number, z: number) => (x % z === 0 ? String(x / z) : `(${x}/${z})`);

/** The quaternion algebra (a, b) over ℚ: matrices or a division ring, with the places that decide. */
export function QuaternionAlgebra() {
  const [a, setA] = useState(-1);
  const [b, setB] = useState(3);
  const bad: string[] = [2, 3, 5, 7, 11, 13].filter((p) => symbol(a, b, p) === -1).map(String);
  if (a < 0 && b < 0) bad.push("the real numbers");
  const sol = bad.length ? null : solve(a, b);
  const step = (set: (n: number) => void, old: number) => (n: number) => set(n === 0 ? (old > 0 ? -1 : 1) : n);
  return (
    <Viz label="matrices or a division ring?">
      <Controls>
        <Stepper label="a" value={a} min={-15} max={15} onChange={step(setA, a)} format={m} />
        <Stepper label="b" value={b} min={-15} max={15} onChange={step(setB, b)} format={m} />
      </Controls>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <svg viewBox="0 0 320 250" role="img" aria-label="table of quaternion algebras for small a and b" style={{ width: "100%", maxWidth: 420 }}>
          {Array.from({ length: 31 }, (_, i) => i - 15).flatMap((p) =>
            Array.from({ length: 31 }, (_, j) => j - 15)
              .filter((q) => p !== 0 && q !== 0)
              .map((q) => {
                const div = (p < 0 && q < 0) || [2, 3, 5, 7, 11, 13].some((r) => symbol(p, q, r) === -1);
                return <rect key={`${p},${q}`} x={36 + 8 * (p + 15)} y={8 * (15 - q)} width={7} height={7} fill={div ? "var(--error)" : "var(--link)"} fillOpacity={div ? 0.75 : 0.25} />;
              }),
          )}
          <rect x={35 + 8 * (a + 15)} y={8 * (15 - b) - 1} width={9} height={9} fill="none" stroke="currentColor" strokeWidth={2} />
        </svg>
      </div>
      <Readout>
        i² = {m(a)}, j² = {m(b)}.{" "}
        {bad.length
          ? `x² − (${m(a)})y² = ${m(b)} has no rational solution. The obstruction lies at ${bad.join(" and ")}${bad.some((s) => s !== "the real numbers") ? " (for a prime p: no solution modulo high powers of p)" : ""}. The algebra is a division ring.`
          : sol
            ? `${frac(sol[0], sol[2])}² − (${m(a)}) · ${frac(sol[1], sol[2])}² = ${m(b)}, so there is an element with reduced norm 0 and the algebra is the ring of 2 × 2 matrices.`
            : "There is no obstruction, so the algebra is the ring of 2 × 2 matrices."}{" "}
        Red squares are division rings, a to the right, b upwards. The obstructions always come in an even number: this is quadratic reciprocity in disguise.
      </Readout>
    </Viz>
  );
}
