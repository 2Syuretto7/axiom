"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const G = 30;

/** For f = xy(x² − y²)/(x² + y²), the second difference f(h, k)/(hk) at the origin is (h² − k²)/(h² + k²): its iterated limits are +1 and −1, so D₁₂f(0) ≠ D₂₁f(0). */
export function MixedPartialsSquare() {
  const [n, setN] = useState(0);
  const [deg, setDeg] = useState(20);
  const L = Math.pow(10, -n);
  const q = (h: number, k: number) => (h * h - k * k) / (h * h + k * k);
  const cells: { x: number; y: number; v: number }[] = [];
  for (let i = 0; i < G; i++)
    for (let j = 0; j < G; j++) {
      const x = -1 + (2 * (i + 0.5)) / G;
      const y = -1 + (2 * (j + 0.5)) / G;
      cells.push({ x, y, v: q(x, y) });
    }
  const w = 2 / G;
  const th = (deg * Math.PI) / 180;
  const along = q(Math.cos(th), Math.sin(th));
  return (
    <Viz label="Mixed partial derivatives that disagree">
      <Controls>
        <Stepper label="window ±10^−n, n" value={n} min={0} max={8} onChange={setN} />
        <Stepper label="approach angle (degrees)" value={deg} min={0} max={180} step={5} onChange={setDeg} />
      </Controls>
      <Plot xmin={-1} xmax={1} ymin={-1} ymax={1} width={340} height={340} label={`The quotient (h² − k²)/(h² + k²) over the square |h|, |k| ≤ ${fmt(L, 8)}; blue is +1, red is −1. The picture is the same at every scale.`}>
        {(s) => (
          <>
            {cells.map((c, k) => (
              <rect key={k} x={s.x(c.x - w / 2).toFixed(1)} y={s.y(c.y + w / 2).toFixed(1)} width={(s.x(w) - s.x(0) + 0.5).toFixed(1)} height={(s.x(w) - s.x(0) + 0.5).toFixed(1)} fill={c.v >= 0 ? "var(--link)" : "var(--error)"} opacity={(0.15 + 0.6 * Math.abs(c.v)).toFixed(2)} />
            ))}
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(Math.cos(th)).toFixed(1)} y2={s.y(Math.sin(th)).toFixed(1)} stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        along {deg}°: {fmt(along, 4)} · k → 0 first, then h → 0: +1 · h → 0 first, then k → 0: −1
      </p>
      <Readout>
        {`Since f vanishes on both axes, the second difference [f(h, k) − f(h, 0) − f(0, k) + f(0, 0)]/(hk) is just (h² − k²)/(h² + k²), whatever the scale ±${fmt(L, 8)}: zooming changes nothing. Letting k → 0 first leaves D₂f(h, 0)/h = 1, so D₁₂f(0, 0) = D₁(D₂f)(0, 0) = 1; letting h → 0 first leaves D₁f(0, k)/k = −1, so D₂₁f(0, 0) = D₂(D₁f)(0, 0) = −1. The quotient has no two-dimensional limit at the origin, and that is exactly what continuity of D₁₂f would have supplied.`}
      </Readout>
    </Viz>
  );
}
