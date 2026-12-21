"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Strogatz section 10.5: the Liapunov exponent λ = lim (1/n) Σ log|f′(x_i)| of the logistic map x ↦ rx(1 − x), computed from the orbit of x₀ = ½ after a transient. It is negative where the attractor is a stable cycle, dips to −∞ at superstable cycles, touches 0 at each period-doubling bifurcation, and is positive in the chaotic regime beyond r∞ ≈ 3.57, reaching log 2 at r = 4. */
export function LiapunovExponent() {
  const [k, setK] = useState(80);
  const lyap = (r: number, n = 2000) => {
    let x = 0.4;
    for (let i = 0; i < 300; i++) x = r * x * (1 - x);
    let sum = 0;
    for (let i = 0; i < n; i++) {
      x = r * x * (1 - x);
      sum += Math.log(Math.max(1e-12, Math.abs(r * (1 - 2 * x))));
    }
    return sum / n;
  };
  const pts: [number, number][] = [];
  for (let i = 0; i <= 300; i++) {
    const r = 3 + i / 300;
    pts.push([r, Math.max(-1.5, lyap(r, 800))]);
  }
  const r = 3 + k / 100;
  const L = lyap(r, 20000);
  return (
    <Viz label="The Liapunov exponent of the logistic map">
      <Controls>
        <Stepper label="r" value={k} min={0} max={100} onChange={setK} format={(v) => fmt(3 + v / 100, 2)} />
      </Controls>
      <Plot xmin={3} xmax={4} ymin={-1.5} ymax={1} width={520} height={320} label="The Liapunov exponent of the logistic map against r, for r from 3 to 4.">
        {(s) => (
          <>
            <polyline points={pts.map(([a, b]) => `${s.x(a).toFixed(1)},${s.y(b).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.2} />
            <line x1={s.x(r)} y1={s.y(-1.5)} x2={s.x(r)} y2={s.y(1)} stroke="var(--error)" strokeOpacity={0.8} />
            <line x1={s.x(3)} y1={s.y(Math.LN2)} x2={s.x(4)} y2={s.y(Math.LN2)} stroke="currentColor" strokeOpacity={0.3} strokeDasharray="4 3" />
          </>
        )}
      </Plot>
      <Readout>
        At r = {fmt(r, 2)} the Liapunov exponent is about {fmt(L, 3)}:{" "}
        {L < -0.01 ? "negative, so nearby orbits converge and the attractor is a stable cycle." : L > 0.01 ? "positive, so nearby orbits separate exponentially and the motion is chaotic." : "close to zero, as at a bifurcation."} The dashed line is log 2 ≈ 0.693, the exponent at r = 4. Values below −1.5 are cut off; at a superstable cycle the exponent is −∞.
      </Readout>
    </Viz>
  );
}
