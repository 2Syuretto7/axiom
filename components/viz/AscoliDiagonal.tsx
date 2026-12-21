"use client";

import { useMemo, useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const f = (x: number, n: number) => Math.sin(x + n) + 0.5 * Math.sin(2 * x + n * n * 0.37);

const checkpoints = (() => {
  const out: number[] = [];
  for (let level = 1; out.length < 15; level++) {
    const m = Math.pow(2, level);
    for (let j = 1; j < m; j += 2) out.push((2 * Math.PI * j) / m);
  }
  return out;
})();

/** Rudin 7.23 and 7.25 and Pugh section 4.3 (Theorem 14): the family fₙ(x) = sin(x + n) + ½ sin(2x + 0.37n²) is bounded and 2-Lipschitz. Choosing, one checkpoint at a time, the fullest quarter of the current range of values thins the sequence to a subsequence that agrees closely at every checkpoint, and equicontinuity spreads the agreement to every x. */
export function AscoliDiagonal() {
  const [steps, setSteps] = useState(0);
  const { survivors, used } = useMemo(() => {
    let alive = Array.from({ length: 20000 }, (_, i) => i + 1);
    const used: number[] = [];
    for (let j = 0; j < steps; j++) {
      const x = checkpoints[j];
      used.push(x);
      for (let pass = 0; pass < 1; pass++) {
        const vals = alive.map((n) => f(x, n));
        const lo = Math.min(...vals);
        const hi = Math.max(...vals);
        const w = (hi - lo) / 4 || 1;
        const bins = [0, 0, 0, 0];
        vals.forEach((v) => bins[Math.min(3, Math.floor((v - lo) / w))]++);
        const best = bins.indexOf(Math.max(...bins));
        alive = alive.filter((_, i) => Math.min(3, Math.floor((vals[i] - lo) / w)) === best);
      }
    }
    return { survivors: alive, used };
  }, [steps]);
  const shown = survivors.slice(0, 25);
  const xs = Array.from({ length: 301 }, (_, i) => (2 * Math.PI * i) / 300);
  let spread = 0;
  xs.forEach((x) => {
    const v = shown.map((n) => f(x, n));
    spread = Math.max(spread, Math.max(...v) - Math.min(...v));
  });
  return (
    <Viz label="Arzelà–Ascoli: thinning a sequence point by point">
      <Controls>
        <Stepper label="checkpoints used" value={steps} min={0} max={8} onChange={setSteps} />
      </Controls>
      <Plot xmin={0} xmax={2 * Math.PI} ymin={-1.7} ymax={1.7} width={480} height={300} label={`The first ${shown.length} surviving members of the sequence after thinning at ${steps} checkpoints.`}>
        {(s) => (
          <>
            {used.map((x, i) => (
              <line key={i} x1={s.x(x)} x2={s.x(x)} y1={s.y(-1.7)} y2={s.y(1.7)} stroke="var(--error)" opacity={0.35} strokeDasharray="3 3" />
            ))}
            {shown.map((n) => (
              <polyline key={n} points={xs.map((x) => `${s.x(x)},${s.y(f(x, n))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.6} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {`Of the first 20000 members, ${survivors.length} survive after ${steps} checkpoint${steps === 1 ? "" : "s"} (dashed lines). Among the first ${shown.length} survivors, the largest vertical spread anywhere on [0, 2π] is ${fmt(spread, 3)}. With infinitely many members and all the checkpoints of a dense set, the diagonal argument leaves an infinite subsequence whose spread tends to 0 uniformly.`}
      </Readout>
    </Viz>
  );
}
