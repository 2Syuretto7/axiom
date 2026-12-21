"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; f: (x: number, y: number) => number; fText: string; text: string; window: [number, number, number, number]; start: Pt; levels: number[]; verdict: string };

const CASES: Record<string, Case> = {
  lotka: {
    label: "Lotka–Volterra",
    F: ([x, y]) => [x * (1 - y), y * (x - 1)],
    f: (x, y) => (x > 0 && y > 0 ? x - Math.log(x) + y - Math.log(y) : NaN),
    fText: "f = x − ln x + y − ln y",
    text: "x' = x(1 − y), y' = y(x − 1)",
    window: [0, 4, 0, 4],
    start: [0.5, 0.5],
    levels: [2.1, 2.4, 2.8, 3.4, 4.2],
    verdict: "L_v f = 0 everywhere: f is a first integral, and every phase curve stays on one level curve, which is closed.",
  },
  pendulum: {
    label: "pendulum",
    F: ([x, y]) => [y, -Math.sin(x)],
    f: (x, y) => y * y / 2 - Math.cos(x),
    fText: "E = y²/2 − cos x",
    text: "x' = y, y' = −sin x",
    window: [-4, 4, -3, 3],
    start: [0, 1.6],
    levels: [-0.8, -0.4, 0.2, 1, 1.6, 2.6],
    verdict: "L_v E = 0: energy is conserved, and the phase curves are the level curves of E.",
  },
  damped: {
    label: "damped pendulum",
    F: ([x, y]) => [y, -Math.sin(x) - 0.25 * y],
    f: (x, y) => y * y / 2 - Math.cos(x),
    fText: "E = y²/2 − cos x",
    text: "x' = y, y' = −sin x − 0.25y",
    window: [-4, 4, -3, 3],
    start: [-3, 2.6],
    levels: [-0.8, -0.4, 0.2, 1, 1.6, 2.6],
    verdict: "L_v E = −0.25y² ≤ 0: energy is not a first integral but a Lyapunov function, and each phase curve crosses the level curves downwards.",
  },
  node: {
    label: "node x' = x, y' = y",
    F: ([x, y]) => [x, y],
    f: (x, y) => (Math.abs(x) > 1e-9 ? Math.atan2(y, x) : NaN),
    fText: "f = polar angle",
    text: "x' = x, y' = y",
    window: [-2, 2, -2, 2],
    start: [0.1, 0.05],
    levels: [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5],
    verdict: "The polar angle is constant on each ray, but it is not continuous at the origin, where every ray ends: the only continuous first integrals on the whole plane are constants.",
  },
};

/** Arnold section 10: the derivative of a function along a vector field, L_v f = ∇f · v, and first integrals (L_v f = 0). The grid shows the sign of L_v f: green where f decreases along the flow, red where it increases, nothing where it is (numerically) zero. */
export function LieDerivative({ system = "lotka" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[system] ? system : "lotka");
  const C = CASES[key];
  const [x0, x1, y0, y1] = C.window;
  const h = 1e-5;
  const L = (x: number, y: number) => {
    const [vx, vy] = C.F([x, y]);
    const fx = (C.f(x + h, y) - C.f(x - h, y)) / (2 * h);
    const fy = (C.f(x, y + h) - C.f(x, y - h)) / (2 * h);
    return fx * vx + fy * vy;
  };
  const dots: { x: number; y: number; s: number }[] = [];
  for (let i = 0; i <= 16; i++)
    for (let j = 0; j <= 12; j++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / 17;
      const y = y0 + ((y1 - y0) * (j + 0.5)) / 13;
      const v = L(x, y);
      if (Number.isFinite(v)) dots.push({ x, y, s: Math.abs(v) < 1e-4 ? 0 : Math.sign(v) });
    }
  // Level curves by marching squares on a coarse grid.
  const N = 90;
  const segs: [number, number, number, number][] = [];
  for (const c of C.levels)
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const xa = x0 + ((x1 - x0) * i) / N;
        const xb = x0 + ((x1 - x0) * (i + 1)) / N;
        const ya = y0 + ((y1 - y0) * j) / N;
        const yb = y0 + ((y1 - y0) * (j + 1)) / N;
        const corners: [number, number, number][] = [
          [xa, ya, C.f(xa, ya) - c],
          [xb, ya, C.f(xb, ya) - c],
          [xb, yb, C.f(xb, yb) - c],
          [xa, yb, C.f(xa, yb) - c],
        ];
        if (corners.some((q) => !Number.isFinite(q[2]))) continue;
        const cross: [number, number][] = [];
        for (let k = 0; k < 4; k++) {
          const [px, py, pv] = corners[k];
          const [qx, qy, qv] = corners[(k + 1) % 4];
          if (pv * qv < 0 && Math.abs(pv - qv) < 2) {
            const u = pv / (pv - qv);
            cross.push([px + u * (qx - px), py + u * (qy - py)]);
          }
        }
        if (cross.length === 2) segs.push([cross[0][0], cross[0][1], cross[1][0], cross[1][1]]);
      }
  const traj = rk2(C.F, C.start, 0.02, 1200, 50).filter(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  return (
    <Viz label="The derivative along a vector field">
      <Controls>
        <Choice label="system" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={420} height={330} label={`Level curves of ${C.fText} for ${C.text}, the sign of its derivative along the field, and a phase curve.`}>
        {(s) => (
          <>
            {segs.map(([a, b, c, d], i) => (
              <line key={i} x1={s.x(a)} y1={s.y(b)} x2={s.x(c)} y2={s.y(d)} stroke="currentColor" strokeOpacity={0.45} />
            ))}
            {dots.map((d, i) =>
              d.s === 0 ? null : <circle key={`d${i}`} cx={s.x(d.x)} cy={s.y(d.y)} r={2.6} fill={d.s < 0 ? "var(--success)" : "var(--error)"} opacity={0.8} />,
            )}
            <polyline points={pts(traj, s)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            <circle cx={s.x(C.start[0])} cy={s.y(C.start[1])} r={3.5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {C.text}, with {C.fText} (grey level curves). At a sample point (1.5, 0.5) the derivative along the field is L_v f = {fmt(L(1.5, 0.5), 4)}. {C.verdict}
      </Readout>
    </Viz>
  );
}
