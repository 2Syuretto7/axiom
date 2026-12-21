"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Rudin 8.7: E(it) = C(t) + iS(t) runs round the unit circle. The partial sums of Σ (it)ⁿ/n! form a spiral path whose end converges to E(it); π is defined as twice the first positive zero of C. */
export function CircleFromSeries() {
  const [t100, setT100] = useState(157);
  const [N, setN] = useState(8);
  const t = t100 / 100;
  const pts: [number, number][] = [[0, 0]];
  let re = 0;
  let im = 0;
  let tr = 1;
  let ti = 0;
  for (let n = 0; n <= N; n++) {
    re += tr;
    im += ti;
    pts.push([re, im]);
    const nr = (-ti * t) / (n + 1);
    const ni = (tr * t) / (n + 1);
    tr = nr;
    ti = ni;
  }
  const circle = Array.from({ length: 201 }, (_, i) => (2 * Math.PI * i) / 200);
  const arc = Array.from({ length: 101 }, (_, i) => (t * i) / 100);
  const C = Math.cos(t);
  const S = Math.sin(t);
  return (
    <Viz label="The exponential on the imaginary axis">
      <Controls>
        <Stepper label="t" value={t100} min={0} max={628} step={1} onChange={setT100} format={(v) => fmt(v / 100, 2)} />
        <Stepper label="terms up to N" value={N} min={0} max={30} onChange={setN} />
      </Controls>
      <Plot xmin={-2.2} xmax={2.2} ymin={-1.6} ymax={1.6} width={440} height={320} label={`The unit circle, the arc from 1 to E(it) for t = ${fmt(t, 2)}, and the path of partial sums of the series for E(it) up to degree ${N}.`}>
        {(s) => (
          <>
            <polyline points={circle.map((a) => `${s.x(Math.cos(a))},${s.y(Math.sin(a))}`).join(" ")} fill="none" stroke="currentColor" opacity={0.25} />
            <polyline points={arc.map((a) => `${s.x(Math.cos(a))},${s.y(Math.sin(a))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={3} />
            <polyline points={pts.slice(1).map(([x, y]) => `${s.x(Math.max(-2.2, Math.min(2.2, x)))},${s.y(Math.max(-1.6, Math.min(1.6, y)))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            <circle cx={s.x(C)} cy={s.y(S)} r={5} fill="var(--success)" />
            <circle cx={s.x(Math.max(-2.2, Math.min(2.2, re)))} cy={s.y(Math.max(-1.6, Math.min(1.6, im)))} r={3.5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {`C(t) = ${fmt(C, 5)}, S(t) = ${fmt(S, 5)}, and the arc from 1 has length t = ${fmt(t, 2)}. Partial sum up to N = ${N}: ${fmt(re, 5)} + ${fmt(im, 5)}i. ${Math.abs(t - Math.PI / 2) < 0.006 ? "Here C(t) is nearly 0: the first positive zero of C is π/2 ≈ 1.5708." : "The first positive zero of C is at t = π/2 ≈ 1.5708."}`}
      </Readout>
    </Viz>
  );
}
