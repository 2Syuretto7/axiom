"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { lorenz, rk3 } from "./ode";

const RS = [0.5, 5, 13.926, 20, 24, 28, 100];

/** Hirsch, Smale and Devaney section 14.2 and Strogatz sections 9.2 and 9.3: the Lorenz equations with σ = 10 and b = 8/3, drawn in the (x, z) plane. The origin is a global sink for r below 1; at r = 1 a pitchfork creates C± = (±√(b(r − 1)), ±√(b(r − 1)), r − 1), which are stable until the subcritical Hopf bifurcation at r_H = σ(σ + b + 3)/(σ − b − 1) ≈ 24.74. For r = 28 solutions wander for ever on the strange attractor. */
export function LorenzPortrait({ r = "28" }: Record<string, string>) {
  const start = RS.indexOf(Number(r));
  const [k, setK] = useState(start >= 0 ? start : 5);
  const R = RS[k];
  const sigma = 10;
  const b = 8 / 3;
  const rH = (sigma * (sigma + b + 3)) / (sigma - b - 1);
  const path = rk3(lorenz(sigma, R, b), [1, 1, 1], 0.005, 8000);
  const c = R > 1 ? Math.sqrt(b * (R - 1)) : 0;
  const zmax = Math.max(10, ...path.map((p) => p[2])) * 1.05;
  const xmax = Math.max(8, ...path.map((p) => Math.abs(p[0]))) * 1.1;
  const lam = (-(sigma + 1) + Math.sqrt((sigma + 1) ** 2 - 4 * sigma * (1 - R))) / 2;
  let text = `r = ${R}. At the origin the eigenvalues are −b = −2.67, ${fmt(lam, 3)} and ${fmt(-(sigma + 1) - lam, 3)}`;
  if (R < 1) text += ": all negative. The origin is a sink, and the Liapunov function x² + σy² + σz² shows that every solution tends to it.";
  else {
    text += `: the origin is a saddle with a two-dimensional stable surface. The equilibria C± = (±${fmt(c, 2)}, ±${fmt(c, 2)}, ${fmt(R - 1, 2)}) exist and are `;
    text += R < rH ? `stable, since r is below r_H ≈ ${fmt(rH, 2)}.` : `unstable, since r is above r_H ≈ ${fmt(rH, 2)}.`;
    if (R === 13.926) text += " At this value the unstable curve of the origin returns exactly to the origin: a homoclinic loop, from which a strange invariant set is born.";
    if (R === 20) text += " Solutions may wander chaotically for a long time before they settle near C+ or C−: transient chaos.";
    if (R === 24) text += " A strange attractor coexists with the stable equilibria; which one a solution reaches depends on where it starts.";
    if (R === 28) text += " With nothing stable left, solutions circle C+ and C− in an erratic sequence of loops on the strange attractor.";
    if (R === 100) text += " For large r the motion becomes periodic again, a surprise noted by Strogatz in exercise 9.3.5.";
  }
  return (
    <Viz label="The Lorenz equations">
      <Controls>
        <Stepper label="r" value={k} min={0} max={RS.length - 1} onChange={setK} format={(i) => String(RS[i])} />
      </Controls>
      <Plot xmin={-xmax} xmax={xmax} ymin={-2} ymax={zmax} width={460} height={400} label={`A solution of the Lorenz equations with r = ${R}, projected onto the x z plane.`}>
        {(s) => (
          <>
            <polyline points={path.map((p) => `${s.x(p[0]).toFixed(1)},${s.y(p[2]).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={0.8} />
            {R > 1 && [c, -c].map((x) => <circle key={x} cx={s.x(x)} cy={s.y(R - 1)} r={4} fill="var(--error)" />)}
            <circle cx={s.x(0)} cy={s.y(0)} r={4} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>{text} Horizontal axis x, vertical axis z; red dots mark C±.</Readout>
    </Viz>
  );
}
