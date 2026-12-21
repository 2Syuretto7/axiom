"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { lorenz, rk3 } from "./ode";

/** Strogatz section 9.4 and Hirsch, Smale and Devaney sections 14.4 and 14.5. Lorenz's map: record the successive local maxima z_n of z(t) on the attractor (σ = 10, b = 8/3, r = 28) and plot z_{n+1} against z_n. The points lie almost on a curve, a tent-shaped function whose slope has size greater than 1 everywhere, so every closed orbit is unstable. The tent map x ↦ 2x on [0, ½], 2 − 2x on [½, 1] is the simplest model with the same property, and the geometric model replaces it by an odd map g with g′ > √2. */
export function LorenzMap({ view = "lorenz" }: Record<string, string>) {
  const [mode, setMode] = useState(view === "tent" ? "tent" : "lorenz");
  const h = 0.005;
  const path = rk3(lorenz(10, 28, 8 / 3), [1, 1, 1], h, 60000);
  const peaks: number[] = [];
  for (let i = 1000; i < path.length - 1; i++) if (path[i][2] > path[i - 1][2] && path[i][2] >= path[i + 1][2]) peaks.push(path[i][2]);
  const pairs = peaks.slice(0, -1).map((z, i) => [z, peaks[i + 1]] as [number, number]);
  let steep = 0;
  const sorted = [...pairs].sort((p, q) => p[0] - q[0]);
  let total = 0;
  for (let i = 1; i < sorted.length; i++) {
    const dz = sorted[i][0] - sorted[i - 1][0];
    if (dz > 0.15) {
      total++;
      if (Math.abs((sorted[i][1] - sorted[i - 1][1]) / dz) > 1) steep++;
    }
  }
  const tent = (x: number) => (x <= 0.5 ? 2 * x : 2 - 2 * x);
  const web: [number, number][] = [];
  let x = 0.1234;
  for (let i = 0; i < 12; i++) {
    const y = tent(x);
    web.push([x, x], [x, y]);
    x = y;
  }
  const lo = 29;
  const hi = 49;
  return (
    <Viz label="The Lorenz map">
      <Controls>
        <Choice
          label="map"
          options={[
            { value: "lorenz", label: "successive maxima of z" },
            { value: "tent", label: "tent map model" },
          ]}
          value={mode}
          onChange={setMode}
        />
      </Controls>
      {mode === "lorenz" ? (
        <Plot xmin={lo} xmax={hi} ymin={lo} ymax={hi} width={420} height={420} label="Each local maximum of z plotted against the next one, for the Lorenz attractor.">
          {(s) => (
            <>
              <line x1={s.x(lo)} y1={s.y(lo)} x2={s.x(hi)} y2={s.y(hi)} stroke="currentColor" strokeOpacity={0.4} />
              {pairs.map(([p, q], i) => (
                <circle key={i} cx={s.x(p)} cy={s.y(q)} r={1.6} fill="var(--link)" />
              ))}
            </>
          )}
        </Plot>
      ) : (
        <Plot xmin={0} xmax={1} ymin={0} ymax={1} width={420} height={420} label="The tent map with a cobweb of one orbit.">
          {(s) => (
            <>
              <line x1={s.x(0)} y1={s.y(0)} x2={s.x(1)} y2={s.y(1)} stroke="currentColor" strokeOpacity={0.4} />
              <polyline points={`${s.x(0)},${s.y(0)} ${s.x(0.5)},${s.y(1)} ${s.x(1)},${s.y(0)}`} fill="none" stroke="var(--link)" strokeWidth={1.6} />
              <polyline points={web.map(([p, q]) => `${s.x(p).toFixed(1)},${s.y(q).toFixed(1)}`).join(" ")} fill="none" stroke="var(--error)" strokeWidth={1} />
            </>
          )}
        </Plot>
      )}
      <Readout>
        {mode === "lorenz"
          ? `${pairs.length} pairs (z_n, z_{n+1}) of successive maxima of z, from a run to t = 300. Although the attractor is not a surface, the points fall almost exactly on a single tent-shaped curve f with z_{n+1} = f(z_n). Comparing neighbouring points, the slope has size greater than 1 on ${fmt((100 * steep) / Math.max(1, total), 0)}% of the curve. So if z* = f(z*) is a fixed point (a closed orbit of the flow), a small error η_n grows like |f′(z*)|^n: every closed orbit is unstable, and the attractor is not a limit cycle.`
          : "The tent map doubles distances everywhere, as the Lorenz map stretches them. The red cobweb follows an orbit from x₀ = 0.1234: it never settles, and nearby starting points would separate by a factor of 2 at each step until they are unrelated. Its fixed points 0 and 2/3 both have |slope| = 2 and are unstable."}
      </Readout>
    </Viz>
  );
}
