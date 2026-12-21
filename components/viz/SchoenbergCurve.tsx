"use client";

import { useMemo, useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Apostol section 9.7: φ has period 2, is 0 on [0, 1/3], rises linearly to 1 on [1/3, 2/3], is 1 on [2/3, 4/3], falls on [4/3, 5/3] and is 0 on [5/3, 2]. */
const phi = (t: number) => {
  const u = ((t % 2) + 2) % 2;
  if (u <= 1 / 3 || u >= 5 / 3) return 0;
  if (u < 2 / 3) return 3 * u - 1;
  if (u <= 4 / 3) return 1;
  return 5 - 3 * u;
};

/** Apostol section 9.7 and Rudin exercise 7.14 (Schoenberg's curve): f₁(t) = Σ 2⁻ⁿ φ(3²ⁿ⁻²t), f₂(t) = Σ 2⁻ⁿ φ(3²ⁿ⁻¹t). The partial sums with N terms in each coordinate are continuous curves; their uniform limit maps [0, 1] onto the unit square. */
export function SchoenbergCurve() {
  const [terms, setTerms] = useState(2);
  const [tt, setTt] = useState(500);
  const samples = Math.min(4 * Math.pow(9, terms), 60000);
  const pts = useMemo(() => {
    const out: [number, number][] = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      let x = 0;
      let y = 0;
      for (let n = 1; n <= terms; n++) {
        x += Math.pow(2, -n) * phi(Math.pow(3, 2 * n - 2) * t);
        y += Math.pow(2, -n) * phi(Math.pow(3, 2 * n - 1) * t);
      }
      out.push([x, y]);
    }
    return out;
  }, [terms, samples]);
  const t = tt / 1000;
  let px = 0;
  let py = 0;
  for (let n = 1; n <= 20; n++) {
    px += Math.pow(2, -n) * phi(Math.pow(3, 2 * n - 2) * t);
    py += Math.pow(2, -n) * phi(Math.pow(3, 2 * n - 1) * t);
  }
  const grid = Math.pow(2, terms);
  return (
    <Viz label="Schoenberg's space-filling curve">
      <Controls>
        <Stepper label="terms" value={terms} min={1} max={5} onChange={setTerms} />
        <Stepper label="t (thousandths)" value={tt} min={0} max={1000} step={10} onChange={setTt} format={(v) => fmt(v / 1000, 2)} />
      </Controls>
      <Plot xmin={-0.05} xmax={1.05} ymin={-0.05} ymax={1.05} width={400} height={400} label={`The curve t ↦ (f₁(t), f₂(t)) using ${terms} terms in each coordinate, and the point of the limit curve at t = ${fmt(t, 2)}.`}>
        {(s) => (
          <>
            <rect x={s.x(0)} y={s.y(1)} width={s.x(1) - s.x(0)} height={s.y(0) - s.y(1)} fill="none" stroke="currentColor" opacity={0.4} />
            <polyline points={pts.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={terms > 3 ? 0.5 : 1.2} />
            <circle cx={s.x(px)} cy={s.y(py)} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`With ${terms} terms the curve passes through every point (j/${grid}, k/${grid}) with 0 ≤ j, k < ${grid}, and is uniformly within 2⁻${terms} of the limit curve in each coordinate. The limit curve at t = ${fmt(t, 3)} is the red point (${fmt(px, 4)}, ${fmt(py, 4)}).`}
      </Readout>
    </Viz>
  );
}
