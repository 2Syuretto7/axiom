"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; text: string; window: number };

const CASES: Record<string, Case> = {
  node: { label: "sink", F: ([x, y]) => [-2 * x + y * y, -y + x * x], text: "x′ = −2x + y², y′ = −y + x²", window: 2.5 },
  spiral: { label: "spiral sink", F: ([x, y]) => [-0.3 * x - y + x * x, x - 0.3 * y], text: "x′ = −0.3x − y + x², y′ = x − 0.3y", window: 2.5 },
  centre: { label: "centre", F: ([x, y]) => [-y + x * (x * x + y * y), x + y * (x * x + y * y)], text: "x′ = −y + x(x² + y²), y′ = x + y(x² + y²)", window: 1.5 },
};

/** Hirsch, Smale and Devaney section 8.2: at a sink the field F satisfies F(X)·X < 0 on every small circle about the equilibrium, so solutions starting inside such a circle never leave it and tend to the equilibrium. Arrows on the circle are green where the field points in and red where it points out. */
export function InwardCircles({ example = "node" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[example] ? example : "node");
  const C = CASES[key];
  const W = C.window;
  const [k, setK] = useState(4);
  const r = (W * k) / 10;
  const N = 36;
  const ring = Array.from({ length: N }, (_, i) => {
    const th = (2 * Math.PI * i) / N;
    const p: Pt = [r * Math.cos(th), r * Math.sin(th)];
    const v = C.F(p);
    const dot = (v[0] * p[0] + v[1] * p[1]) / (r * r);
    const len = Math.hypot(v[0], v[1]) || 1;
    return { p, v: [v[0] / len, v[1] / len] as Pt, dot };
  });
  const worst = Math.max(...ring.map((q) => q.dot));
  const start: Pt = [r * Math.cos(0.7), r * Math.sin(0.7)];
  const traj = rk2(C.F, start, 0.01, 1500, 10 * W).filter(([x, y]) => Math.abs(x) <= W && Math.abs(y) <= W);
  return (
    <Viz label="Does the field point into small circles?">
      <Controls>
        <Choice label="example" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="radius" value={k} min={1} max={9} onChange={setK} format={(v) => fmt((W * v) / 10, 2)} />
      </Controls>
      <Plot xmin={-W} xmax={W} ymin={-W} ymax={W} width={360} height={360} label={`The field of ${C.text} on the circle of radius ${fmt(r, 2)} about the origin, and a solution starting on it.`}>
        {(s) => (
          <>
            <circle cx={s.x(0)} cy={s.y(0)} r={s.x(r) - s.x(0)} fill="none" stroke="currentColor" strokeOpacity={0.5} />
            {ring.map((q, i) => (
              <line
                key={i}
                x1={s.x(q.p[0])}
                y1={s.y(q.p[1])}
                x2={s.x(q.p[0] + 0.12 * W * q.v[0])}
                y2={s.y(q.p[1] + 0.12 * W * q.v[1])}
                stroke={q.dot < 0 ? "var(--success)" : "var(--error)"}
                strokeWidth={2}
              />
            ))}
            <polyline points={pts(traj, s)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            <circle cx={s.x(0)} cy={s.y(0)} r={3} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>
        {C.text}. On the circle of radius {fmt(r, 2)} the largest value of F(X)·X / r² is {fmt(worst, 3)}.{" "}
        {worst < 0
          ? "It is negative, so the field points into the disc all the way round: the solution cannot leave the disc, and it tends to the origin."
          : key === "centre"
            ? "The linear part contributes nothing here (it is a rotation), and the cubic terms push outwards at every radius: this is not a sink at all."
            : "Somewhere on this circle the field points out: the nonlinear terms have won, and the circle is too big for the argument. Shrink it."}
      </Readout>
    </Viz>
  );
}
