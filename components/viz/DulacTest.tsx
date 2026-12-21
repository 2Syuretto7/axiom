"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; g: (x: number, y: number) => number; text: string; gText: string; window: [number, number, number, number]; seeds: Pt[]; note: string };

const CASES: Record<string, Case> = {
  plain: {
    label: "g = 1",
    F: ([x, y]) => [x * (3 - x - 2 * y), y * (2 - x - y)],
    g: () => 1,
    text: "x′ = x(3 − x − 2y), y′ = y(2 − x − y)",
    gText: "g = 1",
    window: [0.02, 3, 0.02, 3],
    seeds: [[0.5, 0.4], [2.5, 2.5], [1.5, 0.2], [0.3, 2.5], [0.2, 0.25], [2.8, 1.2]],
    note: "With g = 1 the divergence (3 − 2x − 2y) + (2 − x − 2y) = 5 − 3x − 4y is positive near the origin and negative further out, so Bendixson's test says nothing.",
  },
  dulac: {
    label: "g = 1/(xy)",
    F: ([x, y]) => [x * (3 - x - 2 * y), y * (2 - x - y)],
    g: (x, y) => 1 / (x * y),
    text: "x′ = x(3 − x − 2y), y′ = y(2 − x − y)",
    gText: "g = 1/(xy)",
    window: [0.02, 3, 0.02, 3],
    seeds: [[0.5, 0.4], [2.5, 2.5], [1.5, 0.2], [0.3, 2.5], [0.2, 0.25], [2.8, 1.2]],
    note: "With g = 1/(xy), ∇·(gF) = ∂/∂x((3 − x − 2y)/y) + ∂/∂y((2 − x − y)/x) = −1/y − 1/x < 0 throughout the open quadrant, which is simply connected: there are no closed orbits there, whatever the coefficients of the competition model.",
  },
  exponential: {
    label: "g = e^(−2x)",
    F: ([x, y]) => [y, -x - y + x * x + y * y],
    g: (x) => Math.exp(-2 * x),
    text: "x′ = y, y′ = −x − y + x² + y²",
    gText: "g = e^(−2x)",
    window: [-1.5, 1.5, -1.5, 1.5],
    seeds: [[0.5, 0], [-0.8, 0.6], [0.2, -0.8], [-1, -1]],
    note: "∇·(gF) = −2e^(−2x)y + e^(−2x)(−1 + 2y) = −e^(−2x) < 0 on the whole plane: no closed orbits anywhere.",
  },
};

/** Strogatz section 7.2: Dulac's criterion. If ∇·(gF) has one sign on a simply connected region, Green's theorem shows there is no closed orbit in it: the flux of gF across a closed orbit is zero, since F is tangent to it, but the integral of the divergence over the inside is not. Dots show the sign of ∇·(gF): green negative, red positive. */
export function DulacTest({ choice = "dulac" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[choice] ? choice : "dulac");
  const C = CASES[key];
  const [x0, x1, y0, y1] = C.window;
  const e = 1e-5;
  const div = (x: number, y: number) => {
    const G = (u: number, v: number) => {
      const f = C.F([u, v]);
      const g = C.g(u, v);
      return [g * f[0], g * f[1]];
    };
    return (G(x + e, y)[0] - G(x - e, y)[0]) / (2 * e) + (G(x, y + e)[1] - G(x, y - e)[1]) / (2 * e);
  };
  const dots: { p: Pt; s: number }[] = [];
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 20; j++) {
      const p: Pt = [x0 + ((x1 - x0) * (i + 0.5)) / 20, y0 + ((y1 - y0) * (j + 0.5)) / 20];
      dots.push({ p, s: Math.sign(div(p[0], p[1])) });
    }
  const mixed = dots.some((d) => d.s > 0) && dots.some((d) => d.s < 0);
  const inside = ([x, y]: Pt) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const curves = C.seeds.map((p) => rk2(C.F, p, 0.01, 2500, 50).filter(inside));
  return (
    <Viz label="Dulac's criterion">
      <Controls>
        <Choice label="test" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={360} height={320} label={`The sign of the divergence of gF for ${C.text} with ${C.gText}, and some solutions.`}>
        {(s) => (
          <>
            {dots.map((d, i) => (d.s === 0 ? null : <circle key={i} cx={s.x(d.p[0])} cy={s.y(d.p[1])} r={2.6} fill={d.s < 0 ? "var(--success)" : "var(--error)"} opacity={0.6} />))}
            {curves.map((c, i) => (
              <polyline key={`c${i}`} points={pts(c, s)} fill="none" stroke="var(--link)" strokeWidth={1.5} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {C.text}, with {C.gText}. {mixed ? "The divergence takes both signs." : "The divergence has one sign throughout."} {C.note}
      </Readout>
    </Viz>
  );
}
