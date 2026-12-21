"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { lorenz, rk3 } from "./ode";

/** Strogatz section 9.3 and exercises 9.3.9 and 9.3.10: two solutions of the Lorenz equations (σ = 10, b = 8/3, r = 28) that start a distance δ₀ apart on the attractor. The separation grows like δ₀e^{λt} with λ ≈ 0.9 until it is as large as the attractor, so predictions to within a tolerance a fail after the time horizon (1/λ)log(a/δ₀): each tenfold gain in the accuracy of the initial data buys only about 2.6 more time units. */
export function LorenzDivergence() {
  const [e, setE] = useState(8);
  const d0 = Math.pow(10, -e);
  const F = lorenz(10, 28, 8 / 3);
  const warm = rk3(F, [1, 1, 1], 0.005, 2000);
  const p0 = warm[warm.length - 1];
  const h = 0.005;
  const n = 8000;
  const a = rk3(F, p0, h, n);
  const b = rk3(F, [p0[0] + d0, p0[1], p0[2]], h, n);
  const logd = a.map((p, i) => [i * h, Math.log10(Math.max(1e-16, Math.hypot(p[0] - b[i][0], p[1] - b[i][1], p[2] - b[i][2])))] as [number, number]);
  const hit = logd.findIndex(([, l]) => l > 0);
  const tH = hit >= 0 ? logd[hit][0] : 40;
  const end = Math.max(1, Math.floor(hit >= 0 ? hit * 0.8 : n * 0.8));
  const t1 = logd[Math.floor(end / 4)];
  const t2 = logd[end];
  const slope = ((t2[1] - t1[1]) / (t2[0] - t1[0])) * Math.LN10;
  return (
    <Viz label="Sensitive dependence on initial conditions">
      <Controls>
        <Stepper label="initial separation δ₀ = 10^−k, k" value={e} min={2} max={12} onChange={setE} />
      </Controls>
      <Plot xmin={0} xmax={40} ymin={-25} ymax={25} width={520} height={240} label="x(t) for two Lorenz solutions that start very close together.">
        {(s) => (
          <>
            <polyline points={a.map((p, i) => `${s.x(i * h).toFixed(1)},${s.y(p[0]).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.1} />
            <polyline points={b.map((p, i) => `${s.x(i * h).toFixed(1)},${s.y(p[0]).toFixed(1)}`).join(" ")} fill="none" stroke="var(--error)" strokeWidth={1.1} strokeDasharray="3 2" />
          </>
        )}
      </Plot>
      <Plot xmin={0} xmax={40} ymin={-13} ymax={2} width={520} height={220} label="The logarithm to base ten of the distance between the two solutions, against time.">
        {(s) => <polyline points={logd.filter((_, i) => i % 4 === 0).map(([t, l]) => `${s.x(t).toFixed(1)},${s.y(l).toFixed(1)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={1.1} />}
      </Plot>
      <Readout>
        Top: x(t) for both solutions, which agree until about t = {fmt(tH, 1)} and then become unrelated. Bottom: log₁₀ of their distance, which climbs along a jagged straight line of slope about {fmt(slope / Math.LN10, 2)}, that is, distances grow like e^(λt) with λ ≈ {fmt(slope, 2)}, before saturating at the size of the attractor. Starting {e} decimal places apart, the solutions are a distance 1 apart by t ≈ {fmt(tH, 1)}.
      </Readout>
    </Viz>
  );
}
