"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { type P3, rk3 } from "./ode";

const AS = [6, 7, 8, 8.5, 9.5, 10.5, 11.5];

/** Hirsch, Smale and Devaney section 16.5: the Chua circuit with a cubic nonlinearity, x′ = a(y − φ(x)), y′ = x − y + z, z′ = −by, φ(x) = x³/16 − x/6, b = 14. As a increases from 6 the equilibrium at x = 1.63 loses stability in a Hopf bifurcation near 6.58; the cycle grows and becomes a chaotic single scroll, then the two symmetric scrolls merge into a double scroll near a = 9, and past the homoclinic orbits at a = 10.92 a large cycle surrounds all three equilibria. */
export function ChuaCircuit({ a = "9.5" }: Record<string, string>) {
  const start = AS.indexOf(Number(a));
  const [k, setK] = useState(start >= 0 ? start : 4);
  const A = AS[k];
  const F = ([x, y, z]: P3): P3 => [A * (y - (x * x * x) / 16 + x / 6), x - y + z, -14 * y];
  const h = 0.005;
  const warm = rk3(F, [1.5, 0, -1.4], h, 30000);
  const path = rk3(F, warm[warm.length - 1], h, 40000);
  let lo = Infinity;
  let hi = -Infinity;
  const maxima: number[] = [];
  for (let i = 1; i < path.length - 1; i++) {
    const x = path[i][0];
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
    if (x > path[i - 1][0] && x >= path[i + 1][0]) maxima.push(x);
  }
  const distinct: number[] = [];
  for (const m of maxima.slice(-60)) if (!distinct.some((d) => Math.abs(d - m) < 0.01)) distinct.push(m);
  const both = lo < -0.5;
  let text: string;
  if (hi - lo < 0.05) text = "The orbit settles on the equilibrium near x = 1.63, a stable spiral.";
  else if (!both && distinct.length <= 4) text = "The orbit settles on a limit cycle round one of the outer equilibria, born in a Hopf bifurcation near a = 6.58. Its mirror image, round the other equilibrium, is also an attractor.";
  else if (!both) text = "The orbit is chaotic but stays on one side: a single scroll, folded like the Rössler band. Its mirror image is a second attractor.";
  else if (distinct.length > 4) text = "The two scrolls have merged: the orbit spirals out round one outer equilibrium, is thrown near the saddle at the origin, and moves to the other scroll at irregular times. This is the double scroll attractor.";
  else text = "Beyond the homoclinic orbits at a = 10.92 the orbit settles on a large symmetric limit cycle that surrounds all three equilibria.";
  return (
    <Viz label="The Chua circuit">
      <Controls>
        <Stepper label="a" value={k} min={0} max={AS.length - 1} onChange={setK} format={(i) => String(AS[i])} />
      </Controls>
      <Plot xmin={-5} xmax={5} ymin={-6} ymax={6} width={440} height={400} label={`The Chua circuit for a = ${A}, b = 14, projected onto the x z plane.`}>
        {(s) => (
          <g>
            <polyline points={path.filter((_, i) => i % 4 === 0).map((p) => `${s.x(p[0]).toFixed(1)},${s.y(p[2]).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={0.7} />
            {[-1.633, 0, 1.633].map((x) => (
              <circle key={x} cx={s.x(x)} cy={s.y(-x)} r={3} fill="var(--ink)" />
            ))}
          </g>
        )}
      </Plot>
      <Readout>
        a = {A}, b = 14, projected onto the (x, z) plane, with the three equilibria (0, 0, 0) and (±1.63, 0, ∓1.63) marked. {text}
      </Readout>
    </Viz>
  );
}
