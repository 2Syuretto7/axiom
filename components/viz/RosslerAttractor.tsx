"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { type P3, rk3 } from "./ode";

const CS = [2.5, 3.5, 4, 5, 5.7];

/** Strogatz section 12.3 and Hirsch, Smale and Devaney section 14.6: the Rössler system x′ = −y − z, y′ = x + ay, z′ = b + z(x − c) with a = b = 0.2. As c increases the limit cycle period-doubles (c = 2.5 period 1, 3.5 period 2, 4 period 4) and reaches a chaotic attractor (c = 5, 5.7), a single folded band. The successive maxima of x then fall on a unimodal curve, so the cascade has Feigenbaum's universal ratios. */
export function RosslerAttractor({ c = "5.7" }: Record<string, string>) {
  const start = CS.indexOf(Number(c));
  const [k, setK] = useState(start >= 0 ? start : 4);
  const C = CS[k];
  const F = ([x, y, z]: P3): P3 => [-y - z, x + 0.2 * y, 0.2 + z * (x - C)];
  const h = 0.01;
  const warm = rk3(F, [1, 1, 0], h, 20000);
  const path = rk3(F, warm[warm.length - 1], h, 30000);
  const maxima: number[] = [];
  for (let i = 1; i < path.length - 1; i++) if (path[i][0] > path[i - 1][0] && path[i][0] >= path[i + 1][0]) maxima.push(path[i][0]);
  const distinct: number[] = [];
  for (const m of maxima.slice(-40)) if (!distinct.some((d) => Math.abs(d - m) < 0.02)) distinct.push(m);
  const period = distinct.length <= 8 ? distinct.length : 0;
  return (
    <Viz label="The Rössler system">
      <Controls>
        <Stepper label="c" value={k} min={0} max={CS.length - 1} onChange={setK} format={(i) => String(CS[i])} />
      </Controls>
      <Plot xmin={-12} xmax={12} ymin={-12} ymax={10} width={440} height={400} label={`The Rössler attractor for c = ${C}, projected onto the x y plane.`}>
        {(s) => <polyline points={path.filter((_, i) => i % 3 === 0).map((p) => `${s.x(p[0]).toFixed(1)},${s.y(p[1]).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={0.7} />}
      </Plot>
      <Readout>
        c = {C}, a = b = 0.2, projected onto the (x, y) plane.{" "}
        {period ? period === 1 ? "The attractor is a simple limit cycle, with one maximum of x per circuit." : `The attractor is a limit cycle that goes round ${period} times before closing, with ${period} different maxima of x.` : `The attractor is chaotic: the maxima of x take ${maxima.length > 40 ? "more than 8" : "many"} different values, and the orbit winds round a single band that is stretched and folded over on itself where z becomes large.`}
      </Readout>
    </Viz>
  );
}
