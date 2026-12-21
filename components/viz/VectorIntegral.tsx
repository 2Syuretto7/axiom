"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "circle" | "ramp" | "spiral";
const FS: Record<Key, { name: string; f: (t: number, w: number) => [number, number] }> = {
  circle: { name: "f(t) = e^{iωt}", f: (t, w) => [Math.cos(w * t), Math.sin(w * t)] },
  ramp: { name: "f(t) = t e^{iωt}", f: (t, w) => [t * Math.cos(w * t), t * Math.sin(w * t)] },
  spiral: { name: "f(t) = e^{(−1 + iω)t}", f: (t, w) => [Math.exp(-t) * Math.cos(w * t), Math.exp(-t) * Math.sin(w * t)] },
};

/** Rudin 6.23 to 6.25 and Apostol 7.50: a Riemann sum for ∫₀¹ f(t) dt with f valued in the plane is a chain of arrows f(t_k)Δt laid end to end. Its length is the sum for ∫|f|, and the distance from start to finish is |sum for ∫ f|, so |∫ f| ≤ ∫ |f|. */
export function VectorIntegral() {
  const [key, setKey] = useState<Key>("circle");
  const [w, setW] = useState(4);
  const [n, setN] = useState(16);
  const { f } = FS[key];
  const pts: [number, number][] = [[0, 0]];
  let x = 0;
  let y = 0;
  let len = 0;
  for (let k = 1; k <= n; k++) {
    const t = (k - 0.5) / n;
    const [u, v] = f(t, w);
    x += u / n;
    y += v / n;
    len += Math.hypot(u, v) / n;
    pts.push([x, y]);
  }
  let ex = 0;
  let ey = 0;
  let el = 0;
  const M = 4000;
  for (let k = 1; k <= M; k++) {
    const t = (k - 0.5) / M;
    const [u, v] = f(t, w);
    ex += u / M;
    ey += v / M;
    el += Math.hypot(u, v) / M;
  }
  let r = 0.2;
  pts.forEach(([a, b]) => (r = Math.max(r, Math.abs(a), Math.abs(b))));
  r *= 1.15;
  return (
    <Viz label="The integral of a vector-valued function">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FS) as Key[]).map((k) => ({ value: k, label: FS[k].name }))} />
        <Stepper label="ω" value={w} min={0} max={20} onChange={setW} />
        <Stepper label="pieces" value={n} min={2} max={64} onChange={setN} />
      </Controls>
      <Plot xmin={-r} xmax={r} ymin={-r} ymax={r} width={400} height={400} label={`A Riemann sum for the integral of ${FS[key].name} over [0, 1] with ω = ${w}, drawn as ${n} arrows laid end to end.`}>
        {(s) => (
          <>
            <polyline points={pts.map(([a, b]) => `${s.x(a)},${s.y(b)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} />
            {pts.map(([a, b], i) => (
              <circle key={i} cx={s.x(a)} cy={s.y(b)} r={2} fill="var(--link)" />
            ))}
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(x)} y2={s.y(y)} stroke="var(--error)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>
        {`Chain length (sum for ∫|f|) = ${fmt(len, 4)}; distance from start to end (|sum for ∫ f|, red) = ${fmt(Math.hypot(x, y), 4)}. Limits: ∫₀¹|f| = ${fmt(el, 4)} and |∫₀¹ f| = ${fmt(Math.hypot(ex, ey), 4)}. The arrows turn as t grows; the faster they turn, the more they cancel.`}
      </Readout>
    </Viz>
  );
}
