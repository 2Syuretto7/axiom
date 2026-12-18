"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

type Key = "parabola" | "ellipse" | "cubic" | "sine" | "spiral";
type V2 = [number, number];

const CURVES: Record<Key, { label: string; formula: string; r: (t: number) => V2; d1: (t: number) => V2; d2: (t: number) => V2; t0: number; t1: number; box: [number, number, number, number] }> = {
  parabola: { label: "parabola y = x²", formula: "⟨t, t²⟩", r: (t) => [t, t * t], d1: (t) => [1, 2 * t], d2: () => [0, 2], t0: -2, t1: 2, box: [-3, 3, -1, 4.5] },
  ellipse: { label: "ellipse ⟨3 cos t, 2 sin t⟩", formula: "⟨3 cos t, 2 sin t⟩", r: (t) => [3 * Math.cos(t), 2 * Math.sin(t)], d1: (t) => [-3 * Math.sin(t), 2 * Math.cos(t)], d2: (t) => [-3 * Math.cos(t), -2 * Math.sin(t)], t0: 0, t1: 2 * Math.PI, box: [-5, 5, -4, 4] },
  cubic: { label: "y = x³ − 3x + 1", formula: "⟨t, t³ − 3t + 1⟩", r: (t) => [t, t * t * t - 3 * t + 1], d1: (t) => [1, 3 * t * t - 3], d2: (t) => [0, 6 * t], t0: -2.1, t1: 2.1, box: [-3, 3, -2.5, 4.5] },
  sine: { label: "y = sin x", formula: "⟨t, sin t⟩", r: (t) => [t, Math.sin(t)], d1: (t) => [1, Math.cos(t)], d2: (t) => [0, -Math.sin(t)], t0: -Math.PI, t1: Math.PI, box: [-4, 4, -3, 3] },
  spiral: { label: "spiral ⟨t cos t, t sin t⟩", formula: "⟨t cos t, t sin t⟩", r: (t) => [t * Math.cos(t), t * Math.sin(t)], d1: (t) => [Math.cos(t) - t * Math.sin(t), Math.sin(t) + t * Math.cos(t)], d2: (t) => [-2 * Math.sin(t) - t * Math.cos(t), 2 * Math.cos(t) - t * Math.sin(t)], t0: 0.2, t1: 3 * Math.PI, box: [-10, 10, -9, 9] },
};

/** Arc length, unit tangent and normal, curvature and the osculating circle of a plane curve. */
export function OsculatingCircle() {
  const [key, setKey] = useState<Key>("parabola");
  const [frac, setFrac] = useState(60);
  const c = CURVES[key];
  const t = c.t0 + ((c.t1 - c.t0) * frac) / 100;
  const [x, y] = c.r(t);
  const [xp, yp] = c.d1(t);
  const [xpp, ypp] = c.d2(t);
  const speed = Math.hypot(xp, yp);
  const cross = xp * ypp - yp * xpp;
  const kappa = Math.abs(cross) / speed ** 3;
  const T: V2 = [xp / speed, yp / speed];
  const sgn = cross >= 0 ? 1 : -1;
  const Nv: V2 = [-sgn * T[1], sgn * T[0]];
  const R = kappa > 1e-9 ? 1 / kappa : Infinity;
  const centre: V2 = [x + R * Nv[0], y + R * Nv[1]];
  // Arc length from t0 by Simpson's rule.
  const n = 200;
  let s = 0;
  if (t > c.t0) {
    const h = (t - c.t0) / n;
    for (let i = 0; i <= n; i++) {
      const [a, b] = c.d1(c.t0 + i * h);
      const w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
      s += w * Math.hypot(a, b);
    }
    s *= h / 3;
  }
  const [xmin, xmax, ymin, ymax] = c.box;
  const scale = Math.min(xmax - xmin, ymax - ymin) / 6;
  return (
    <Viz label="Curvature and the osculating circle">
      <Controls>
        <Choice label="curve" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(CURVES) as Key[]).map((k) => ({ value: k, label: CURVES[k].label }))} />
        <Stepper label="t" value={frac} min={0} max={100} step={2} onChange={setFrac} format={() => fmt(t, 3)} />
      </Controls>
      <p className="mono-line">
        r(t) = {c.formula} · point ({fmt(x, 3)}, {fmt(y, 3)}) · speed ‖r′‖ = {fmt(speed, 3)} · arc length from t = {fmt(c.t0, 3)}: s = {fmt(s, 4)}
      </p>
      <p className="mono-line">
        <span className="hot">κ = |x′y″ − y′x″| / ‖r′‖³ = {fmt(kappa, 4)}</span>
        {Number.isFinite(R) ? ` · radius of curvature 1/κ = ${fmt(R, 4)} · centre (${fmt(centre[0], 3)}, ${fmt(centre[1], 3)})` : " · the curve is momentarily straight (κ = 0): no circle"}
      </p>
      <Plot xmin={xmin} xmax={xmax} ymin={ymin} ymax={ymax} width={480} height={Math.round((480 * (ymax - ymin)) / (xmax - xmin))} label={`The curve ${c.formula} with its osculating circle at t = ${fmt(t, 3)}.`}>
        {(sc) => {
          const pts: string[] = [];
          for (let i = 0; i <= 400; i++) {
            const [a, b] = c.r(c.t0 + ((c.t1 - c.t0) * i) / 400);
            pts.push(`${i ? "L" : "M"}${sc.x(a).toFixed(1)},${sc.y(b).toFixed(1)}`);
          }
          const circ: string[] = [];
          if (Number.isFinite(R) && R < 60) {
            for (let i = 0; i <= 120; i++) {
              const th = (i * 2 * Math.PI) / 120;
              circ.push(`${i ? "L" : "M"}${sc.x(centre[0] + R * Math.cos(th)).toFixed(1)},${sc.y(centre[1] + R * Math.sin(th)).toFixed(1)}`);
            }
          }
          return (
            <>
              {circ.length ? <path d={circ.join("")} fill="none" stroke="var(--success)" strokeWidth={1.6} /> : null}
              {circ.length ? <circle cx={sc.x(centre[0])} cy={sc.y(centre[1])} r={3} fill="var(--success)" /> : null}
              <path d={pts.join("")} fill="none" stroke="var(--link)" strokeWidth={2.2} />
              <Arrow s={sc} x0={x} y0={y} x1={x + scale * T[0]} y1={y + scale * T[1]} color="var(--error)" />
              {kappa > 1e-9 ? <Arrow s={sc} x0={x} y0={y} x1={x + scale * Nv[0]} y1={y + scale * Nv[1]} color="currentColor" /> : null}
              <circle cx={sc.x(x)} cy={sc.y(y)} r={4} fill="var(--error)" />
            </>
          );
        }}
      </Plot>
      <Readout>{`Red arrow: the unit tangent T. Dark arrow: the unit normal N, pointing the way the curve bends. Green: the osculating circle, the circle that best fits the curve at this point. It touches the curve, shares its tangent, and bends at the same rate, so its radius is 1/κ and its centre lies along N. Where the curve is sharp the circle is small; near an inflection point it grows without bound.`}</Readout>
    </Viz>
  );
}
