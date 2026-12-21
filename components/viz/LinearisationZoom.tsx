"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; A: [number, number, number, number]; text: string; lin: string; verdict: string };

const CASES: Record<string, Case> = {
  saddle: {
    label: "saddle",
    F: ([x, y]) => [x + y * y, -y],
    A: [1, 0, 0, -1],
    text: "x′ = x + y², y′ = −y",
    lin: "x′ = x, y′ = −y",
    verdict: "The eigenvalues 1 and −1 have nonzero real parts, so the equilibrium is hyperbolic: zooming in, the nonlinear curves (solid) straighten onto the linear ones (dashed).",
  },
  spiral: {
    label: "spiral source",
    F: ([x, y]) => [x / 2 - y - (x * x * x + y * y * x) / 2, x + y / 2 - (y * y * y + x * x * y) / 2],
    A: [0.5, -1, 1, 0.5],
    text: "x′ = x/2 − y − (x³ + xy²)/2, y′ = x + y/2 − (y³ + x²y)/2",
    lin: "x′ = x/2 − y, y′ = x + y/2",
    verdict: "The eigenvalues 1/2 ± i are hyperbolic. Far out the nonlinear curves wind onto the circle r = 1, which no linear system can do, but near the origin they spiral out just like the linear ones.",
  },
  centre: {
    label: "centre",
    F: ([x, y]) => [-y + x * (x * x + y * y), x + y * (x * x + y * y)],
    A: [0, -1, 1, 0],
    text: "x′ = −y + x(x² + y²), y′ = x + y(x² + y²)",
    lin: "x′ = −y, y′ = x",
    verdict: "The eigenvalues ±i have zero real part. The linear curves are circles; the nonlinear ones spiral out (r′ = r³), at every scale. Linearisation does not decide this case.",
  },
  degenerate: {
    label: "zero eigenvalue",
    F: ([x, y]) => [x * x, -y],
    A: [0, 0, 0, -1],
    text: "x′ = x², y′ = −y",
    lin: "x′ = 0, y′ = −y",
    verdict: "The eigenvalue 0 makes the equilibrium nonhyperbolic. The linearisation has a whole line of equilibria; the nonlinear system has one, approached from the left and left on the right.",
  },
};

const ZOOMS = [2, 1, 0.5, 0.25, 0.1];

/** Hirsch, Smale and Devaney section 8.1: near a hyperbolic equilibrium the phase curves of a nonlinear system look like those of its linearisation, more and more so as one zooms in; at a centre or a zero eigenvalue the linearisation can mislead at every scale. */
export function LinearisationZoom({ example = "saddle" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[example] ? example : "saddle");
  const [z, setZ] = useState(0);
  const C = CASES[key];
  const w = ZOOMS[z];
  const [a, b, c, d] = C.A;
  const L = ([x, y]: Pt): Pt => [a * x + b * y, c * x + d * y];
  const seeds: Pt[] = Array.from({ length: 10 }, (_, i) => {
    const th = (2 * Math.PI * i) / 10 + 0.3;
    return [0.6 * w * Math.cos(th), 0.6 * w * Math.sin(th)];
  });
  const inside = ([x, y]: Pt) => Math.abs(x) <= w && Math.abs(y) <= w;
  const run = (G: (p: Pt) => Pt, p: Pt) => [rk2(G, p, 0.01, 700, 10 * w).filter(inside), rk2(G, p, -0.01, 700, 10 * w).filter(inside)];
  const tr = a + d;
  const det = a * d - b * c;
  const disc = tr * tr - 4 * det;
  const eig = disc >= 0 ? `${fmt((tr + Math.sqrt(disc)) / 2, 3)} and ${fmt((tr - Math.sqrt(disc)) / 2, 3)}` : `${fmt(tr / 2, 3)} ± ${fmt(Math.sqrt(-disc) / 2, 3)}i`;
  return (
    <Viz label="Zooming in on an equilibrium">
      <Controls>
        <Choice label="example" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="zoom level" value={z} min={0} max={ZOOMS.length - 1} onChange={setZ} format={(v) => `window ±${ZOOMS[v]}`} />
      </Controls>
      <Plot xmin={-w} xmax={w} ymin={-w} ymax={w} width={360} height={360} label={`Phase curves of ${C.text} (solid) and of its linearisation ${C.lin} (dashed) in the window of half-width ${w}.`}>
        {(s) => (
          <>
            {seeds.map((p, i) =>
              run(L, p).map((tr, j) => <polyline key={`l${i}${j}`} points={pts(tr, s)} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeDasharray="4 3" />),
            )}
            {seeds.map((p, i) => run(C.F, p).map((tr, j) => <polyline key={`n${i}${j}`} points={pts(tr, s)} fill="none" stroke="var(--link)" strokeWidth={1.6} />))}
            <circle cx={s.x(0)} cy={s.y(0)} r={3.5} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>
        {C.text}, linearised at the origin to {C.lin}, with eigenvalues {eig}. {C.verdict}
      </Readout>
    </Viz>
  );
}
