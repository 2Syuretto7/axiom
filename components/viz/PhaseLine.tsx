"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { lineKind, pts, rk1, zeros } from "./ode";

/** "ax" written for a reader: x, −x, 0 or 2.5x. */
const times = (a: number, v: string) => (a === 1 ? v : a === -1 ? `−${v}` : a === 0 ? "0" : `${fmt(a, 2)}${v}`);

type Eq = {
  label: string;
  /** f(x; p) for the parameter p. */
  f: (x: number, p: number) => number;
  xmin: number;
  xmax: number;
  /** The parameter, if the family has one. */
  param?: { name: string; min: number; max: number; step: number; start: number };
  x0: { min: number; max: number; step: number; start: number };
  T: number;
  formula: (p: number) => string;
  note?: (p: number, fixed: number[]) => string;
};

const EQS: Record<string, Eq> = {
  linear: {
    label: "x′ = ax",
    f: (x, a) => a * x,
    xmin: -2,
    xmax: 2,
    param: { name: "a", min: -2, max: 2, step: 0.25, start: 1 },
    x0: { min: -1.75, max: 1.75, step: 0.25, start: 0.5 },
    T: 3,
    formula: (a) => `x′ = ${times(a, "x")}`,
    note: (a) =>
      a === 0
        ? "With a = 0 every point is an equilibrium: this is the bifurcation value, where the slightest change of a changes the whole picture."
        : a > 0
          ? "With a > 0 the origin is a source: every other solution ke^(at) runs away from it."
          : "With a < 0 the origin is a sink: every solution ke^(at) decays to it.",
  },
  sine: {
    label: "x′ = sin x",
    f: (x) => Math.sin(x),
    xmin: -7,
    xmax: 7,
    x0: { min: -6.5, max: 6.5, step: 0.25, start: 0.75 },
    T: 8,
    formula: () => "x′ = sin x",
    note: () => "The stable points are the odd multiples of π, the unstable ones the even multiples. A solution starting at π/4 accelerates, is fastest at π/2, then slows as it creeps up to π.",
  },
  cubic: {
    label: "x′ = rx − x³",
    f: (x, r) => r * x - x * x * x,
    xmin: -2,
    xmax: 2,
    param: { name: "r", min: -1, max: 2, step: 0.25, start: 1 },
    x0: { min: -1.75, max: 1.75, step: 0.25, start: 0.25 },
    T: 8,
    formula: (r) => (r === 0 ? "x′ = −x³" : `x′ = ${times(r, "x")} − x³`),
  },
  logistic: {
    label: "x′ = ax(1 − x)",
    f: (x, a) => a * x * (1 - x),
    xmin: -0.5,
    xmax: 1.6,
    param: { name: "a", min: 0.5, max: 3, step: 0.25, start: 1 },
    x0: { min: -0.1, max: 1.5, step: 0.05, start: 0.05 },
    T: 10,
    formula: (a) => `x′ = ${times(a, "x")}(1 − x)`,
    note: () => "Every positive starting population tends to the carrying capacity 1; below 0 the model has no meaning, and solutions run off to −∞.",
  },
  harvest: {
    label: "x′ = x(1 − x) − h",
    f: (x, h) => x * (1 - x) - h,
    xmin: -0.2,
    xmax: 1.3,
    param: { name: "h", min: 0, max: 0.4, step: 0.01, start: 0.15 },
    x0: { min: 0, max: 1.2, step: 0.05, start: 0.5 },
    T: 12,
    formula: (h) => `x′ = x(1 − x) − ${fmt(h, 2)}`,
    note: (h) =>
      h < 0.25 - 1e-9
        ? "Below the threshold (the source) the population is fished out in a finite time; above it, the population settles at the sink."
        : h < 0.25 + 1e-9
          ? "At h = 1/4 the two equilibria have merged into one half-stable point at x = 1/2: a saddle-node bifurcation."
          : "Past h = 1/4 there are no equilibria at all: every population is fished out in a finite time.",
  },
  quota: {
    label: "x′ = x(1 − x) − px",
    f: (x, p) => x * (1 - x) - p * x,
    xmin: -0.2,
    xmax: 1.3,
    param: { name: "p", min: 0, max: 1, step: 0.05, start: 0.5 },
    x0: { min: 0, max: 1.2, step: 0.05, start: 0.1 },
    T: 20,
    formula: (p) => (p === 0 ? "x′ = x(1 − x)" : `x′ = x(1 − x) − ${times(p, "x")}`),
    note: (p) => {
      const B = 1 - p;
      return p < 1 ? `The steady population is B = ${fmt(B, 2)} and the steady catch is pB = ${fmt(p * B, 4)}; the largest catch, 1/4, comes at p = 1/2, and the steady state stays stable.` : "With p = 1 the relative quota eats all the growth, and the population dies out.";
    },
  },
};

/** Hirsch, Smale and Devaney 1.1 to 1.3, Strogatz 2.1 to 2.4 and Arnold section 1.5 to 1.10: the graph of f, the phase line it draws (filled dots stable, open dots unstable, arrows the direction of flow) and solutions x(t), with one starting value picked out. */
export function PhaseLine({ eq = "sine" }: { eq?: string }) {
  const E = EQS[eq] ?? EQS.sine;
  const [p, setP] = useState(E.param?.start ?? 0);
  const [x0, setX0] = useState(E.x0.start);
  const f = (x: number) => E.f(x, p);
  const fixed = zeros(f, E.xmin, E.xmax, 3000);
  const allFixed = Math.abs(f(E.xmin + 0.123)) < 1e-12 && Math.abs(f(E.xmax - 0.321)) < 1e-12;
  let fmax = 0.2;
  for (let i = 0; i <= 200; i++) fmax = Math.max(fmax, Math.abs(f(E.xmin + ((E.xmax - E.xmin) * i) / 200)));
  const span = fmax * 1.15;
  const h = E.T / 600;
  const lim = 1e6;
  const sol = (s: number) => rk1((_, x) => f(x), 0, s, h, 600, lim);
  const starts: number[] = [];
  const nStarts = 9;
  for (let i = 0; i < nStarts; i++) starts.push(E.xmin + ((E.xmax - E.xmin) * (i + 0.5)) / nStarts);
  const main = sol(x0);
  const end = main[main.length - 1];
  const escaped = end[0] < E.T - 1e-9;
  const kinds = fixed.map((z) => lineKind(f, z));
  // Arrows on the phase line: one in each gap between fixed points.
  const cuts = [E.xmin, ...fixed, E.xmax];
  const arrows: { x: number; dir: number }[] = [];
  if (!allFixed)
    for (let i = 0; i + 1 < cuts.length; i++) {
      const m = (cuts[i] + cuts[i + 1]) / 2;
      const v = f(m);
      if (cuts[i + 1] - cuts[i] > 0.04 * (E.xmax - E.xmin) && Math.abs(v) > 1e-9) arrows.push({ x: m, dir: Math.sign(v) });
    }
  const fate = escaped
    ? `runs off to ${end[1] > 0 ? "+∞" : "−∞"} in finite time, at about t = ${fmt(end[0], 2)}`
    : end[1] > E.xmax || end[1] < E.xmin
      ? `has left the picture by t = ${fmt(E.T, 1)}, heading for ${end[1] > 0 ? "+∞" : "−∞"}`
      : `is near x = ${fmt(end[1], 3)} at t = ${fmt(E.T, 1)}`;
  const listed = allFixed
    ? "every point is fixed"
    : fixed.length
      ? fixed.map((z, i) => `${fmt(z, 3)} (${kinds[i]})`).join(", ")
      : "none";
  return (
    <Viz label={`The phase line of ${E.label}`}>
      <Controls>
        {E.param ? <Stepper label={E.param.name} value={p} min={E.param.min} max={E.param.max} step={E.param.step} onChange={setP} format={(v) => fmt(v, 2)} /> : null}
        <Stepper label="x(0)" value={x0} min={E.x0.min} max={E.x0.max} step={E.x0.step} onChange={setX0} format={(v) => fmt(v, 2)} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
        <Plot xmin={E.xmin} xmax={E.xmax} ymin={-span} ymax={span} width={340} height={300} label={`The graph of f for ${E.formula(p)}, with the phase line along the x-axis.`}>
          {(s) => (
            <>
              <path d={curve(f, E.xmin, E.xmax, s, 400)} fill="none" stroke="var(--link)" strokeWidth={2} />
              {arrows.map((a, i) => (
                <path key={i} d={`M${s.x(a.x) - 7 * a.dir} ${s.y(0) - 5} L${s.x(a.x) + 7 * a.dir} ${s.y(0)} L${s.x(a.x) - 7 * a.dir} ${s.y(0) + 5}`} fill="none" stroke="currentColor" strokeWidth={1.8} />
              ))}
              {!allFixed &&
                fixed.map((z, i) => (
                  <circle key={`z${i}`} cx={s.x(z)} cy={s.y(0)} r={5} fill={kinds[i] === "stable" ? "currentColor" : "var(--canvas)"} stroke="currentColor" strokeWidth={1.5} />
                ))}
              <circle cx={s.x(x0)} cy={s.y(0)} r={3.5} fill="var(--success)" />
            </>
          )}
        </Plot>
        <Plot xmin={0} xmax={E.T} ymin={E.xmin} ymax={E.xmax} width={340} height={300} label={`Solutions x(t) of ${E.formula(p)} for 0 ≤ t ≤ ${E.T}, with x(0) = ${fmt(x0, 2)} picked out.`}>
          {(s) => (
            <>
              {!allFixed && fixed.map((z, i) => <line key={`e${i}`} x1={s.x(0)} x2={s.x(E.T)} y1={s.y(z)} y2={s.y(z)} stroke="currentColor" strokeDasharray="4 4" opacity={0.5} />)}
              {starts.map((v, i) => (
                <polyline key={i} points={pts(sol(v), s)} fill="none" stroke="currentColor" opacity={0.3} />
              ))}
              <polyline points={pts(main, s)} fill="none" stroke="var(--success)" strokeWidth={2.2} />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        {E.formula(p)}. Fixed points: {listed}. The solution with x(0) = {fmt(x0, 2)} {fate}. {E.note ? E.note(p, fixed) : ""}
      </Readout>
    </Viz>
  );
}
