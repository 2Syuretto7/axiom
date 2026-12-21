"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts } from "./ode";

const TAU = 2 * Math.PI;

/** Strogatz section 8.6: two coupled phase oscillators θ1′ = ω1 + K sin(θ2 − θ1), θ2′ = ω2 + K sin(θ1 − θ2), drawn on the square with opposite sides glued (the torus). The phase difference φ = θ1 − θ2 obeys φ′ = ω1 − ω2 − 2K sin φ, so the oscillators lock exactly when |ω1 − ω2| ≤ 2K; the locked cycle is destroyed in a saddle-node bifurcation of cycles as the frequencies are pulled apart. */
export function LockingTorus() {
  const [kw, setKw] = useState(6);
  const [kk, setKk] = useState(4);
  const w1 = 1 + kw / 20;
  const w2 = 1;
  const K = kk / 20;
  const h = 0.02;
  let a = 0.3;
  let b = 2.5;
  let ua = a;
  let ub = b;
  const segs: Pt[][] = [[[a, b]]];
  const N = 15000;
  for (let i = 0; i < N; i++) {
    const da = w1 + K * Math.sin(b - a);
    const db = w2 + K * Math.sin(a - b);
    const a2 = a + (h / 2) * da;
    const b2 = b + (h / 2) * db;
    const ea = w1 + K * Math.sin(b2 - a2);
    const eb = w2 + K * Math.sin(a2 - b2);
    ua += h * ea;
    ub += h * eb;
    const na = ((ua % TAU) + TAU) % TAU;
    const nb = ((ub % TAU) + TAU) % TAU;
    if (Math.abs(na - a) > Math.PI || Math.abs(nb - b) > Math.PI) segs.push([]);
    a = na;
    b = nb;
    if (i < 6000) segs[segs.length - 1].push([a, b]);
  }
  const ratio = ua / ub;
  const locked = Math.abs(w1 - w2) <= 2 * K;
  const shown = segs.filter((g) => g.length > 1);
  return (
    <Viz label="Phase locking of two coupled oscillators">
      <Controls>
        <Stepper label="ω1 (with ω2 = 1)" value={kw} min={0} max={20} onChange={setKw} format={(v) => fmt(1 + v / 20, 2)} />
        <Stepper label="coupling K" value={kk} min={0} max={10} onChange={setKk} format={(v) => fmt(v / 20, 2)} />
      </Controls>
      <Plot xmin={0} xmax={TAU} ymin={0} ymax={TAU} width={380} height={380} label="A solution on the torus, drawn on the square [0, 2π]² with opposite sides glued; horizontal is θ1, vertical is θ2.">
        {(s) => (
          <>
            {shown.map((g, i) => (
              <polyline key={i} points={pts(g, s)} fill="none" stroke="var(--link)" strokeWidth={1} strokeOpacity={0.8} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        ω1 = {fmt(w1, 2)}, ω2 = 1, K = {fmt(K, 2)}.{" "}
        {locked
          ? `|ω1 − ω2| ≤ 2K, so the oscillators lock: φ settles where sin φ = ${fmt((w1 - w2) / (2 * K || 1), 3)}, and both run at the compromise frequency (ω1 + ω2)/2 = ${fmt((w1 + w2) / 2, 3)}. The solution tends to a closed curve of slope 1.`
          : `|ω1 − ω2| > 2K: no locking. The measured ratio of turns of θ1 to turns of θ2 is ${fmt(ratio, 4)}; the solution drifts, closing up only if this ratio is rational.`}
      </Readout>
    </Viz>
  );
}
