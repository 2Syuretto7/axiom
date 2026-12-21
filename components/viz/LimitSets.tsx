"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; text: string; window: [number, number, number, number]; start: Pt; note: string };

const CASES: Record<string, Case> = {
  cycle: {
    label: "limit cycle",
    F: ([x, y]) => {
      const r = Math.hypot(x, y);
      return [0.5 * x * (1 - r * r) - y, 0.5 * y * (1 - r * r) + x];
    },
    text: "r′ = (r − r³)/2, θ′ = 1",
    window: [-1.6, 1.6, -1.6, 1.6],
    start: [0.05, 0],
    note: "The solution spirals out from near the source at the origin. Its ω-limit set is the unit circle, a closed orbit; its α-limit set is the origin.",
  },
  homoclinic: {
    label: "homoclinic loops",
    F: ([x, y]) => {
      const g = x ** 4 / 4 - (x * x) / 2 + (y * y) / 2;
      return [-y - g * (x * x * x - x), x * x * x - x - g * y];
    },
    text: "x′ = −y − g(x³ − x), y′ = x³ − x − gy, g = x⁴/4 − x²/2 + y²/2",
    window: [-2, 2, -1.5, 1.5],
    start: [1.9, 0],
    note: "Here g is the energy of the double well, and the extra terms push the solution towards the level g = 0. Starting far out, the solution accumulates on the saddle at the origin and both homoclinic loops through it: an ω-limit set that is neither an equilibrium nor a closed orbit, but contains an equilibrium.",
  },
  square: {
    label: "heteroclinic square",
    F: ([x, y]) => [Math.sin(x) * (-0.1 * Math.cos(x) - Math.cos(y)), Math.sin(y) * (Math.cos(x) - 0.1 * Math.cos(y))],
    text: "x′ = sin x(−0.1 cos x − cos y), y′ = sin y(cos x − 0.1 cos y)",
    window: [-0.3, 3.45, -0.3, 3.45],
    start: [Math.PI / 2 + 0.05, Math.PI / 2],
    note: "The solution leaves the source at (π/2, π/2) and spirals out towards the boundary of the square 0 ≤ x, y ≤ π, made of four saddles joined by four heteroclinic orbits. That whole square is its ω-limit set.",
  },
};

/** Hirsch, Smale and Devaney section 10.1: limit sets. The ω-limit set of a point is the set of points that its solution comes back arbitrarily close to as t → ∞. The early part of the solution is drawn faint and the late part bold, so the bold part traces out the ω-limit set. */
export function LimitSets({ example = "cycle" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[example] ? example : "cycle");
  const C = CASES[key];
  const [k, setK] = useState(4);
  const T = 15 * k;
  const h = 0.02;
  const traj = rk2(C.F, C.start, h, Math.round(T / h), 1e3);
  const cut = Math.floor(traj.length * 0.6);
  const [x0, x1, y0, y1] = C.window;
  return (
    <Viz label="Where solutions end up">
      <Controls>
        <Choice label="example" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="run time" value={k} min={1} max={10} onChange={setK} format={(v) => fmt(15 * v, 0)} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={380} height={340} label={`The solution of ${C.text} from (${fmt(C.start[0], 2)}, ${fmt(C.start[1], 2)}) up to time ${T}; the last 40 per cent is bold.`}>
        {(s) => (
          <>
            <polyline points={pts(traj.slice(0, cut + 1), s)} fill="none" stroke="var(--link)" strokeOpacity={0.3} />
            <polyline points={pts(traj.slice(cut), s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(C.start[0])} cy={s.y(C.start[1])} r={3.5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {C.text}, run for time {T}. {C.note}
      </Readout>
    </Viz>
  );
}
