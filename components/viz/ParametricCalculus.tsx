"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type C = {
  name: string;
  x: (t: number) => number;
  y: (t: number) => number;
  t0: number;
  t1: number;
  xr: [number, number];
  yr: [number, number];
  shade: boolean;
  note: string;
};

const CURVES: Record<string, C> = {
  cycloid: { name: "cycloid: x = t − sin t, y = 1 − cos t", x: (t) => t - Math.sin(t), y: (t) => 1 - Math.cos(t), t0: 0, t1: 2 * Math.PI, xr: [-0.5, 6.8], yr: [-0.6, 2.6], shade: true, note: "Over the whole arch the area is 3π (three times the rolling wheel) and the length is 8 (four times its diameter). At t = 0 and 2π both x′ and y′ vanish: the point stops, and the curve has a cusp." },
  parabola: { name: "x = t² − 3, y = 2t − 1", x: (t) => t * t - 3, y: (t) => 2 * t - 1, t0: -3, t1: 4, xr: [-4, 14], yr: [-8, 8], shade: false, note: "dy/dx = 1/t. At t = 0, x′ = 0 while y′ = 2: the point moves straight up for an instant, and the tangent is vertical at (−3, −1)." },
  cubic: { name: "x = 2t + 1, y = t³ − 3t + 4", x: (t) => 2 * t + 1, y: (t) => t ** 3 - 3 * t + 4, t0: -2, t1: 2, xr: [-4, 6], yr: [-1, 7], shade: true, note: "x is increasing, so this is the graph of a function. dy/dx = (3t² − 3)/2 vanishes at t = ±1: a maximum at (−1, 6) and a minimum at (3, 2)." },
  semicircle: { name: "x = 3 cos t, y = 3 sin t", x: (t) => 3 * Math.cos(t), y: (t) => 3 * Math.sin(t), t0: 0, t1: Math.PI, xr: [-4, 4], yr: [-1, 4], shade: true, note: "Here x decreases, so ∫ y x′ dt comes out negative: −9π/2 over the half-turn. The area is its absolute value. The length is 3π, half the circumference." },
  loop: { name: "x = t² − 4t, y = 2t³ − 6t", x: (t) => t * t - 4 * t, y: (t) => 2 * t ** 3 - 6 * t, t0: -2, t1: 3, xr: [-6, 14], yr: [-8, 38], shade: false, note: "dy/dx = (6t² − 6)/(2t − 4) = 3(t² − 1)/(t − 2). Horizontal tangents at t = ±1, a vertical tangent at t = 2 where x turns back." },
  astroid: { name: "astroid: x = cos³ t, y = sin³ t", x: (t) => Math.cos(t) ** 3, y: (t) => Math.sin(t) ** 3, t0: 0, t1: 2 * Math.PI, xr: [-1.3, 1.3], yr: [-1.3, 1.3], shade: false, note: "dy/dx = −tan t, but at t = 0, π/2, π, 3π/2 both x′ and y′ vanish and the curve has cusps. The total length is 6." },
};

const N = 80;
const h = 1e-5;

/** Slope, concavity, speed, arc length and area for a parametric curve, as the parameter moves along it. */
export function ParametricCalculus() {
  const [key, setKey] = useState("cycloid");
  const [k, setK] = useState(20);
  const c = CURVES[key];
  const t = c.t0 + ((c.t1 - c.t0) * k) / N;
  const xp = (s: number) => (c.x(s + h) - c.x(s - h)) / (2 * h);
  const yp = (s: number) => (c.y(s + h) - c.y(s - h)) / (2 * h);
  const vx = xp(t);
  const vy = yp(t);
  const speed = Math.hypot(vx, vy);
  const slope = vy / vx;
  const slopeAt = (s: number) => yp(s) / xp(s);
  const d2 = (slopeAt(t + 1e-3) - slopeAt(t - 1e-3)) / 2e-3 / vx;
  let len = 0;
  let area = 0;
  const m = 400;
  const dt = (t - c.t0) / m;
  for (let i = 0; i < m; i++) {
    const s = c.t0 + (i + 0.5) * dt;
    len += Math.hypot(xp(s), yp(s)) * dt;
    area += c.y(s) * xp(s) * dt;
  }
  const px = c.x(t);
  const py = c.y(t);
  const stalled = speed < 1e-3;
  const vertical = !stalled && Math.abs(vx) < 1e-6 * Math.max(1, speed);
  const width = 520;
  const ratio = (c.yr[1] - c.yr[0]) / (c.xr[1] - c.xr[0]);
  const height = Math.round(Math.min(400, Math.max(200, 48 + (width - 48) * ratio)));
  const span = Math.max(c.xr[1] - c.xr[0], c.yr[1] - c.yr[0]);
  const arrow = stalled ? 0 : (0.18 * span) / Math.max(speed, 1e-9);
  return (
    <Viz label="Calculus of parametric curves">
      <Controls>
        <Choice label="Curve" value={key} onChange={(v) => { setKey(v); setK(20); }} options={Object.keys(CURVES).map((q) => ({ value: q, label: CURVES[q].name }))} />
        <Stepper label="t" value={k} min={0} max={N} onChange={setK} format={() => fmt(t, 3)} />
      </Controls>
      <p className="mono-line">
        x′ = {fmt(vx, 3)}, y′ = {fmt(vy, 3)} · dy/dx = {stalled ? "undefined (x′ = y′ = 0)" : vertical ? "undefined (vertical)" : fmt(slope, 3)}
        {!stalled && !vertical && Number.isFinite(d2) ? ` · d²y/dx² = ${fmt(d2, 3)}` : ""}
      </p>
      <p className="mono-line">
        speed = {fmt(speed, 3)} · <span className="hot">arc length so far = {fmt(len, 4)}</span> · ∫ y x′ dt so far = {fmt(area, 4)}
      </p>
      <Plot xmin={c.xr[0]} xmax={c.xr[1]} ymin={c.yr[0]} ymax={c.yr[1]} width={width} height={height} label={`The curve ${c.name} at t = ${fmt(t, 3)}, with its tangent line and velocity vector.`}>
        {(s) => {
          const pts = (a: number, b: number, n: number) => {
            let d = "";
            for (let i = 0; i <= n; i++) {
              const q = a + ((b - a) * i) / n;
              d += `${i ? "L" : "M"}${s.x(c.x(q)).toFixed(1)},${s.y(c.y(q)).toFixed(1)}`;
            }
            return d;
          };
          const big = 2 * span;
          const ux = stalled ? 0 : vx / speed;
          const uy = stalled ? 0 : vy / speed;
          return (
            <>
              {c.shade && k > 0 ? <path d={`${pts(c.t0, t, 200)}L${s.x(px).toFixed(1)},${s.y(0).toFixed(1)}L${s.x(c.x(c.t0)).toFixed(1)},${s.y(0).toFixed(1)}Z`} fill="var(--link)" opacity={0.15} /> : null}
              <path d={pts(c.t0, c.t1, 600)} fill="none" stroke="currentColor" opacity={0.35} strokeWidth={1.5} />
              {k > 0 ? <path d={pts(c.t0, t, 400)} fill="none" stroke="var(--link)" strokeWidth={2.4} /> : null}
              {stalled ? null : <line x1={s.x(px - big * ux)} y1={s.y(py - big * uy)} x2={s.x(px + big * ux)} y2={s.y(py + big * uy)} stroke="var(--success)" strokeWidth={1.4} strokeDasharray="5 4" />}
              {stalled ? null : <line x1={s.x(px)} y1={s.y(py)} x2={s.x(px + arrow * vx)} y2={s.y(py + arrow * vy)} stroke="var(--error)" strokeWidth={2.4} />}
              {stalled ? null : <circle cx={s.x(px + arrow * vx)} cy={s.y(py + arrow * vy)} r={3} fill="var(--error)" />}
              <circle cx={s.x(px)} cy={s.y(py)} r={4.5} fill="var(--error)" />
            </>
          );
        }}
      </Plot>
      <Readout>{`Green: the tangent line, with slope y′/x′. Red: the direction of the velocity (x′, y′), whose length is the speed. Blue: the arc traced so far${c.shade ? ", with the region under it shaded" : ""}. ${c.note}`}</Readout>
    </Viz>
  );
}
