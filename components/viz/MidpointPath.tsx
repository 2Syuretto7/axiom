"use client";

import { useMemo, useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { normalDraw, rng } from "./prob";

const LAST = 12;

function stages(seed: number) {
  const u = rng(seed);
  const all = [[0, normalDraw(u)]];
  for (let n = 1; n <= LAST; n++) {
    const p = all[n - 1];
    const q = [p[0]];
    for (let i = 1; i < p.length; i++) q.push((p[i - 1] + p[i]) / 2 + normalDraw(u) * 2 ** (-(n + 1) / 2), p[i]);
    all.push(q);
  }
  return all;
}

/** Ross and Peköz, section 7.3: path n has 2^n pieces and comes from path n - 1 by moving every midpoint. */
export function MidpointPath() {
  const [n, setN] = useState(2);
  const [seed, setSeed] = useState(2);
  const all = useMemo(() => stages(seed), [seed]);
  const now = all[n];
  const before = n > 0 ? all[n - 1] : null;
  const steps = now.slice(1).map((v, i) => v - now[i]);
  const move = before ? Math.max(...before.slice(1).map((v, i) => Math.abs(now[2 * i + 1] - (before[i] + v) / 2))) : 0;
  const top = Math.max(1.5, ...all[LAST].map(Math.abs)) * 1.05;
  return (
    <Viz label="moving midpoints">
      <Controls>
        <Stepper label="path number n" value={n} min={0} max={LAST} onChange={setN} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new random numbers
        </button>
      </Controls>
      <Chart x={[0, 1]} y={[-top, top]} width={560} height={270} label="Path n, with path n minus 1 behind it">
        {(s) => (
          <>
            {before && <polyline points={before.map((v, i) => `${s.x(i / (before.length - 1))},${s.y(v)}`).join(" ")} fill="none" stroke="var(--error)" strokeWidth={1.5} opacity={0.6} />}
            <polyline points={now.map((v, i) => `${s.x(i / (now.length - 1))},${s.y(v)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={n > 6 ? 1.1 : 2} />
            {n < 6 && now.map((v, i) => <circle key={i} cx={s.x(i / (now.length - 1))} cy={s.y(v)} r={3} fill="var(--link)" />)}
          </>
        )}
      </Chart>
      <Readout>
        {before ? `Red: path ${n - 1}. Largest move of a midpoint: ${move.toFixed(3)}. ` : ""}
        {2 ** n} {n === 0 ? "increment" : "increments"}: the sum of their squares is {steps.reduce((a, d) => a + d * d, 0).toFixed(3)}, the sum of their absolute values is {steps.reduce((a, d) => a + Math.abs(d), 0).toFixed(2)}.
      </Readout>
    </Viz>
  );
}
