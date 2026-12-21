"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";

const alpha = (t: number) => [Math.sin(2 * t), Math.sin(t)];

/** Munkres section 23 (Example 3) and Spivak problem 5-2: α(t) = (sin 2t, sin t) on (−π, π) is one-to-one, of class C^∞, and has nonzero derivative, but its image, a figure eight, is not a 1-manifold. The inverse of α is not continuous at the origin: points of the image near the origin come from parameters near 0 and from parameters near ±π. */
export function FigureEightPatch() {
  const [eps10, setEps10] = useState(3);
  const [t10, setT10] = useState(28);
  const eps = eps10 / 10;
  const t = t10 / 10;
  const N = 1200;
  const path = (s: Scale, inside: boolean) => {
    let d = "";
    let pen = false;
    for (let i = 1; i < N; i++) {
      const u = -Math.PI + (2 * Math.PI * i) / N;
      const [x, y] = alpha(u);
      const ok = Math.hypot(x, y) < eps === inside;
      if (!ok) { pen = false; continue; }
      d += `${pen ? "L" : "M"}${s.x(x).toFixed(1)},${s.y(y).toFixed(1)}`;
      pen = true;
    }
    return d;
  };
  // parameter intervals whose image lies in the disc of radius eps
  const runs: [number, number][] = [];
  let start: number | null = null;
  for (let i = 1; i < N; i++) {
    const u = -Math.PI + (2 * Math.PI * i) / N;
    const inD = Math.hypot(...alpha(u)) < eps;
    if (inD && start === null) start = u;
    if (!inD && start !== null) { runs.push([start, u]); start = null; }
  }
  if (start !== null) runs.push([start, Math.PI]);
  const [px, py] = alpha(t);
  const near = Math.hypot(px, py) < eps;
  return (
    <Viz label="A one-to-one curve whose image is not a manifold">
      <Controls>
        <Stepper label="window radius ε" value={eps10} min={1} max={8} step={1} onChange={setEps10} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="parameter t" value={t10} min={-31} max={31} step={1} onChange={setT10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-1.3} xmax={1.3} ymin={-1.2} ymax={1.2} label={`The figure eight traced by α(t) = (sin 2t, sin t) for t in (−π, π). The part inside the disc of radius ${fmt(eps, 1)} about the origin is drawn in red; the point α(${fmt(t, 1)}) is marked.`}>
        {(s) => (
          <>
            <circle cx={s.x(0)} cy={s.y(0)} r={Math.abs(s.x(eps) - s.x(0))} fill="var(--error)" fillOpacity={0.08} stroke="var(--error)" strokeDasharray="4 3" />
            <path d={path(s, false)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <path d={path(s, true)} fill="none" stroke="var(--error)" strokeWidth={3} />
            <circle cx={s.x(px)} cy={s.y(py)} r={5} fill="var(--success)" />
          </>
        )}
      </Plot>
      <Readout>
        {`α(${fmt(t, 1)}) = (${fmt(px, 3)}, ${fmt(py, 3)})${near ? ", inside the window" : ""}. The parameters whose images lie within ${fmt(eps, 1)} of the origin α(0) form ${runs.length} interval${runs.length === 1 ? "" : "s"}: ${runs.map(([a, b]) => `(${fmt(a, 2)}, ${fmt(b, 2)})`).join(", ")}. However small ε is, the intervals near −π and π are there, so α⁻¹ sends points close to α(0) to parameters close to ±π: α⁻¹ is not continuous, and α is not a coordinate patch. No other choice of patch works either, because no neighbourhood of the origin in the image is an open arc.`}
      </Readout>
    </Viz>
  );
}
