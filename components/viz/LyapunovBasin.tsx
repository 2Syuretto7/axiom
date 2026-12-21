"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, contour, pts, rk2 } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; L: (x: number, y: number) => number; text: string; lText: string; window: [number, number, number, number]; seeds: Pt[]; note: string };

const CASES: Record<string, Case> = {
  quadratic: {
    label: "x′ = −2x − y²",
    F: ([x, y]) => [-2 * x - y * y, -y - x * x],
    L: (x, y) => x * x + y * y,
    text: "x′ = −2x − y², y′ = −y − x²",
    lText: "L = x² + y²",
    window: [-2.5, 2.5, -2.5, 2.5],
    seeds: [[1, 1], [-1, 1.2], [0.5, -1.3], [-1.2, -0.8], [1.6, 0.4], [1.5, 1.5], [-0.3, 2], [2, -1.6]],
    note: "L̇ = −4x² − 2y² − 2xy² − 2x²y is negative near the origin but positive in places further out (red dots). The largest circle on which L̇ < 0 holds at every point inside lies in the basin of attraction of the origin.",
  },
  cubic: {
    label: "x′ = −y − x³",
    F: ([x, y]) => [-y - x * x * x, x],
    L: (x, y) => x * x + y * y,
    text: "x′ = −y − x³, y′ = x",
    lText: "L = x² + y²",
    window: [-2, 2, -2, 2],
    seeds: [[1.8, 0], [0, 1.2], [-0.6, -0.6]],
    note: "L̇ = −2x⁴ ≤ 0, zero on the whole y-axis. So L is a Lyapunov function but not a strict one. No solution other than the origin stays on the y-axis (there x′ = −y ≠ 0), so solutions keep losing L, and the origin is asymptotically stable although its linearisation is a centre.",
  },
  pendulum: {
    label: "damped pendulum",
    F: ([x, y]) => [y, -Math.sin(x) - 0.3 * y],
    L: (x, y) => y * y / 2 + 1 - Math.cos(x),
    text: "θ′ = v, v′ = −sin θ − 0.3v",
    lText: "E = v²/2 + 1 − cos θ",
    window: [-4, 4, -3, 3],
    seeds: [[0, 2.4], [-3, 1], [2.5, -0.5], [0, -2.6]],
    note: "Ė = −0.3v² ≤ 0: friction drains the energy, except at the instants when v = 0. The energy levels below E = 2 (the energy of the upright position) are closed curves around the rest position, and every solution starting inside one of them tends to the rest position.",
  },
};

/** Hirsch, Smale and Devaney section 9.2: Lyapunov functions. Grey curves are level sets of L; dots mark the sign of L̇ = ∇L · F (green negative, red positive). Where L̇ < 0 solutions cross the level curves inwards, so a sublevel set of L on which L̇ < 0 is trapped and lies in the basin of attraction. */
export function LyapunovBasin({ system = "quadratic" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[system] ? system : "quadratic");
  const C = CASES[key];
  const [x0, x1, y0, y1] = C.window;
  const e = 1e-5;
  const Ldot = (x: number, y: number) => {
    const [u, v] = C.F([x, y]);
    return ((C.L(x + e, y) - C.L(x - e, y)) / (2 * e)) * u + ((C.L(x, y + e) - C.L(x, y - e)) / (2 * e)) * v;
  };
  const dots: { p: Pt; s: number }[] = [];
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 20; j++) {
      const p: Pt = [x0 + ((x1 - x0) * (i + 0.5)) / 20, y0 + ((y1 - y0) * (j + 0.5)) / 20];
      const d = Ldot(p[0], p[1]);
      dots.push({ p, s: Math.abs(d) < 1e-6 ? 0 : Math.sign(d) });
    }
  // The largest c such that L̇ < 0 on the whole set 0 < L < c, searched on a fine grid.
  let cmax = Infinity;
  const N = 160;
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= N; j++) {
      const x = x0 + ((x1 - x0) * i) / N;
      const y = y0 + ((y1 - y0) * j) / N;
      if (Math.hypot(x, y) > 1e-9 && Ldot(x, y) > 1e-12) cmax = Math.min(cmax, C.L(x, y));
    }
  const levels = Array.from({ length: 6 }, (_, k) => ((k + 1) / 6) * Math.min(C.L(x1, 0), C.L(0, y1)));
  const segs = levels.flatMap((c) => contour(C.L, C.window, c, 70));
  const trap = Number.isFinite(cmax) ? contour(C.L, C.window, cmax, 90) : [];
  const inside = ([x, y]: Pt) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const curves = C.seeds.map((p) => rk2(C.F, p, 0.02, 1200, 50).filter(inside));
  return (
    <Viz label="Lyapunov functions and basins of attraction">
      <Controls>
        <Choice label="system" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={380} height={340} label={`Level sets of ${C.lText}, the sign of its derivative along ${C.text}, and some solutions.`}>
        {(s) => (
          <>
            {dots.map((d, i) => (d.s === 0 ? null : <circle key={i} cx={s.x(d.p[0])} cy={s.y(d.p[1])} r={2.4} fill={d.s < 0 ? "var(--success)" : "var(--error)"} opacity={0.6} />))}
            {segs.map(([a, b, c, d], i) => (
              <line key={`l${i}`} x1={s.x(a)} y1={s.y(b)} x2={s.x(c)} y2={s.y(d)} stroke="currentColor" strokeOpacity={0.4} />
            ))}
            {trap.map(([a, b, c, d], i) => (
              <line key={`t${i}`} x1={s.x(a)} y1={s.y(b)} x2={s.x(c)} y2={s.y(d)} stroke="currentColor" strokeWidth={2.4} />
            ))}
            {curves.map((c, i) => (
              <polyline key={`c${i}`} points={pts(c, s)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {C.text}, with {C.lText}.{" "}
        {Number.isFinite(cmax)
          ? `On the window, L̇ < 0 at every point with 0 < L < ${fmt(cmax, 3)} (thick curve), so that region lies in the basin of the equilibrium.`
          : "On the whole window L̇ ≤ 0."}{" "}
        {C.note}
      </Readout>
    </Viz>
  );
}
