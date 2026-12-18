"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Simpson's rule for ∫_a^b f, enough for a picture. */
function simpson(f: (t: number) => number, a: number, b: number, n = 400): number {
  if (a === b) return 0;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}
const semi = (t: number) => Math.sqrt(Math.max(0, 1 - t * t));
/** A(y): area of the sector from (1, 0) round to (y, √(1 − y²)). */
const A = (y: number) => (y * semi(y)) / 2 + simpson(semi, y, 1);
const PI = 2 * simpson(semi, -1, 1, 4000);

/** Spivak's definition: cos x is the number y in [−1, 1] whose sector has area A(y) = x/2, and sin x = √(1 − y²). */
export function SectorArea() {
  const [k, setK] = useState(8);
  const x = (PI * k) / 24;
  // A is decreasing from π/2 to 0, so bisect for A(y) = x/2.
  let lo = -1;
  let hi = 1;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (A(mid) > x / 2) lo = mid;
    else hi = mid;
  }
  const c = (lo + hi) / 2;
  const s = semi(c);
  const pts = Array.from({ length: 121 }, (_, i) => 1 - ((1 - c) * i) / 120);
  return (
    <Viz label="defining cosine by area">
      <Controls>
        <Stepper label="x" value={k} min={0} max={24} onChange={setK} format={(j) => `${j}π/24 ≈ ${fmt((PI * j) / 24, 4)}`} />
      </Controls>
      <Plot xmin={-1.2} xmax={1.2} ymin={-0.2} ymax={1.2} width={460} height={288} label={`The upper unit semicircle, with the sector of area x/2 = ${fmt(x / 2, 4)} shaded; its edge meets the circle at (cos x, sin x) = (${fmt(c, 4)}, ${fmt(s, 4)}).`}>
        {(sc) => (
          <>
            <path d={`M ${sc.x(0)} ${sc.y(0)} ${pts.map((t) => `L ${sc.x(t)} ${sc.y(semi(t))}`).join(" ")} Z`} fill="var(--success)" opacity={0.3} />
            <path d={Array.from({ length: 201 }, (_, i) => -1 + i / 100).map((t, i) => `${i ? "L" : "M"} ${sc.x(t)} ${sc.y(semi(t))}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={2} />
            <line x1={sc.x(0)} y1={sc.y(0)} x2={sc.x(c)} y2={sc.y(s)} stroke="var(--link)" strokeWidth={1.5} />
            <line x1={sc.x(c)} y1={sc.y(0)} x2={sc.x(c)} y2={sc.y(s)} stroke="var(--link)" strokeDasharray="4 3" />
            <circle cx={sc.x(c)} cy={sc.y(s)} r={4} fill="currentColor" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        A(cos x) = {fmt(A(c), 5)} = x/2 · cos x = {fmt(c, 5)} · sin x = √(1 − cos²x) = {fmt(s, 5)}
      </p>
      <Readout>
        {`π is defined as 2∫₋₁¹√(1 − t²) dt ≈ ${fmt(PI, 6)}, twice the area of the upper half disc. For each x in [0, π], cos x is the unique y with A(y) = x/2, found here by bisection, since A decreases from π/2 to 0. No angles or triangles are used: everything comes from an integral and the intermediate value theorem.`}
      </Readout>
    </Viz>
  );
}
