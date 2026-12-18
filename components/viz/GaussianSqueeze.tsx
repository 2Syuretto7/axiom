"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

function erfApprox(x: number) {
  // Abramowitz and Stegun 7.1.26, accurate to about 1e-7.
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
  return x >= 0 ? y : -y;
}

/** ∫∫ over the inscribed disk ≤ I(r)² ≤ ∫∫ over the circumscribed disk, with I(r) = ∫ from −r to r of e^(−u²) du; polar coordinates make the disks easy. */
export function GaussianSqueeze() {
  const [r10, setR10] = useState(10);
  const r = r10 / 10;
  const inner = (t: number) => Math.PI * (1 - Math.exp(-t * t));
  const outer = (t: number) => Math.PI * (1 - Math.exp(-2 * t * t));
  const sq = (t: number) => Math.PI * erfApprox(t) ** 2;
  return (
    <Viz label="The Gaussian integral by squeezing">
      <Controls>
        <Stepper label="r" value={r10} min={1} max={30} onChange={setR10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={0} xmax={3} ymin={0} ymax={3.6} height={260} label="Three functions of r: the integral of e^(−x²−y²) over the disk of radius r, over the square [−r, r]², and over the disk of radius r√2, all rising to π.">
        {(s) => (
          <>
            <line x1={s.x(0)} y1={s.y(Math.PI)} x2={s.x(3)} y2={s.y(Math.PI)} stroke="currentColor" strokeDasharray="4 4" opacity={0.5} />
            <path d={curve(inner, 0, 3, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <path d={curve(sq, 0, 3, s)} fill="none" stroke="var(--success)" strokeWidth={2.5} />
            <path d={curve(outer, 0, 3, s)} fill="none" stroke="var(--error)" strokeWidth={2} />
            <line x1={s.x(r)} y1={s.y(0)} x2={s.x(r)} y2={s.y(3.6)} stroke="currentColor" opacity={0.4} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        π(1 − e^(−r²)) = {fmt(inner(r), 6)} ≤ I(r)² = {fmt(sq(r), 6)} ≤ π(1 − e^(−2r²)) = {fmt(outer(r), 6)}
      </p>
      <Readout>
        {`The square [−r, r]² sits between the disk of radius r and the disk of radius r√2, and e^(−x²−y²) is positive, so the integrals are in the same order. Over a disk, polar coordinates give ∫₀^{2π}∫₀^R e^(−ρ²) ρ dρ dθ = π(1 − e^(−R²)) exactly. Both bounds tend to π, so I(r)² → π and ∫ from −∞ to ∞ of e^(−u²) du = √π.`}
      </Readout>
    </Viz>
  );
}
