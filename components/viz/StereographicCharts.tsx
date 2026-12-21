"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const deg = Math.PI / 180;

/** Munkres section 41: an abstract manifold is given by charts and smooth transition functions. The circle has two stereographic charts, projecting from the north pole N onto the line y = 0 (coordinate u = x/(1 − y)) and from the south pole S (coordinate v = x/(1 + y)). Where both are defined, uv = 1, so the transition function is v = 1/u, smooth with derivative −1/u², which is negative: the two charts overlap negatively, and replacing v by −v makes them overlap positively. */
export function StereographicCharts() {
  const [a, setA] = useState(30);
  const t = a * deg;
  const x = Math.cos(t), y = Math.sin(t);
  const atN = a === 90;
  const atS = a === 270;
  const u = atN ? NaN : x / (1 - y);
  const v = atS ? NaN : x / (1 + y);
  const clip = (z: number) => Math.max(-3.4, Math.min(3.4, z));
  return (
    <Viz label="Two stereographic charts on the circle">
      <Controls>
        <Stepper label="angle of the point p" value={a} min={0} max={355} step={5} onChange={setA} format={(k) => `${k}°`} />
      </Controls>
      <Plot xmin={-3.5} xmax={3.5} ymin={-1.6} ymax={1.6} width={480} height={220} label={`The unit circle, the point p at angle ${a} degrees, and the lines from the north pole and from the south pole through p, meeting the x-axis at u = ${fmt(u, 3)} and v = ${fmt(v, 3)}.`}>
        {(s) => (
          <>
            <line x1={s.x(-3.5)} y1={s.y(0)} x2={s.x(3.5)} y2={s.y(0)} stroke="var(--ink-faint)" strokeWidth={1} />
            <circle cx={s.x(0)} cy={s.y(0)} r={Math.abs(s.x(1) - s.x(0))} fill="none" stroke="var(--ink)" strokeWidth={1.5} />
            {!atN ? <line x1={s.x(0)} y1={s.y(1)} x2={s.x(clip(u))} y2={s.y(Math.abs(u) > 3.4 ? 1 - (1 - y) * (3.4 / Math.abs(x || 1e-9)) : 0)} stroke="var(--link)" strokeWidth={1.8} /> : null}
            {!atS ? <line x1={s.x(0)} y1={s.y(-1)} x2={s.x(clip(v))} y2={s.y(Math.abs(v) > 3.4 ? -1 + (1 + y) * (3.4 / Math.abs(x || 1e-9)) : 0)} stroke="var(--success)" strokeWidth={1.8} /> : null}
            <circle cx={s.x(0)} cy={s.y(1)} r={4} fill="var(--link)" />
            <circle cx={s.x(0)} cy={s.y(-1)} r={4} fill="var(--success)" />
            <circle cx={s.x(x)} cy={s.y(y)} r={5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {atN
          ? `p is the north pole, which the chart from N misses. In the chart from S, v = ${fmt(v, 4)}.`
          : atS
            ? `p is the south pole, which the chart from S misses. In the chart from N, u = ${fmt(u, 4)}.`
            : `In the chart from N, u = ${fmt(u, 4)}; in the chart from S, v = ${fmt(v, 4)}. Their product is ${fmt(u * v, 4)}, so v = 1/u on the overlap, a smooth transition function with derivative −1/u² = ${fmt(-1 / (u * u), 4)} < 0. The charts overlap negatively; using −v in place of v gives an orientation.`}
      </Readout>
    </Viz>
  );
}
