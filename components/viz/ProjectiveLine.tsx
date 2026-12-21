"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

/** Arnold sections 35.1 and 35.4: the equation x′ = x² on the line has solutions x(t) = x₀/(1 − x₀t) that reach infinity at t = 1/x₀, so the field on the line has no phase flow. Adding the point at infinity turns the line into the projective line, a circle, with angle θ = 2 arctan x; in the coordinate y = −1/x near infinity the equation is y′ = 1, so the solution passes through infinity and continues for all time, entering again from x = −∞. On the compact circle the field has a phase flow. */
export function ProjectiveLine() {
  const [k, setK] = useState(0);
  const x0 = 0.5;
  const t = k * 0.25;
  const blow = 1 / x0;
  const x = Math.abs(t - blow) < 1e-9 ? Infinity : x0 / (1 - x0 * t);
  const theta = Number.isFinite(x) ? 2 * Math.atan(x) : Math.PI;
  const trail: [number, number][] = [];
  for (let i = 0; i <= 200; i++) {
    const tt = (t * i) / 200;
    const xx = Math.abs(tt - blow) < 1e-9 ? Infinity : x0 / (1 - x0 * tt);
    const th = Number.isFinite(xx) ? 2 * Math.atan(xx) : Math.PI;
    trail.push([Math.sin(th), -Math.cos(th)]);
  }
  return (
    <Viz label="The projective line">
      <Controls>
        <Stepper label="t" value={k} min={0} max={24} onChange={setK} format={(i) => (i * 0.25).toFixed(2)} />
      </Controls>
      <Plot xmin={-1.6} xmax={1.6} ymin={-1.4} ymax={1.4} width={360} height={320} label={`The solution of x′ = x² from x = 0.5, at time ${t.toFixed(2)}, on the projective line.`}>
        {(s) => (
          <g>
            <circle cx={s.x(0)} cy={s.y(0)} r={s.x(1) - s.x(0)} fill="none" stroke="var(--ink)" strokeWidth={1} />
            <polyline points={trail.map(([a, b]) => `${s.x(a).toFixed(1)},${s.y(b).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={3} opacity={0.6} />
            <circle cx={s.x(0)} cy={s.y(-1)} r={3} fill="var(--ink)" />
            <text x={s.x(0)} y={s.y(-1) + 18} fontSize={12} textAnchor="middle" fill="var(--ink)">
              x = 0
            </text>
            <text x={s.x(0)} y={s.y(1) - 8} fontSize={12} textAnchor="middle" fill="var(--ink)">
              x = ∞
            </text>
            <text x={s.x(1) + 8} y={s.y(0) + 4} fontSize={12} fill="var(--ink)">
              x = 1
            </text>
            <text x={s.x(-1) - 8} y={s.y(0) + 4} fontSize={12} textAnchor="end" fill="var(--ink)">
              x = −1
            </text>
            <circle cx={s.x(Math.sin(theta))} cy={s.y(-Math.cos(theta))} r={6} fill="var(--error)" />
          </g>
        )}
      </Plot>
      <Readout>
        The circle is the line with one point at infinity added, the point x placed at angle 2 arctan x from the bottom. t = {t.toFixed(2)}:{" "}
        {t < blow ? `x = ${x.toFixed(3)} on the line. The solution reaches infinity at t = 2, so on the line it stops existing there.` : t === blow ? "the solution is at the point at infinity. On the line it has ceased to exist; on the circle, where the equation reads y′ = 1 in the coordinate y = −1/x, it passes straight through." : `x = ${x.toFixed(3)}: having passed through infinity, the solution has come back in from x = −∞ and is climbing towards the equilibrium at 0, which it approaches as t → ∞.`}
      </Readout>
    </Viz>
  );
}
