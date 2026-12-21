"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { lineKind, zeros } from "./ode";

type Family = {
  label: string;
  formula: string;
  f: (x: number, r: number, q: number) => number;
  r: { min: number; max: number; step: number; start: number };
  /** A second parameter held fixed while r sweeps the diagram. */
  q?: { name: string; min: number; max: number; step: number; start: number };
  xmin: number;
  xmax: number;
  fmax: number;
  note: (r: number, q: number, fixed: number[]) => string;
};

const count = (n: number) => (n === 0 ? "no fixed points" : n === 1 ? "one fixed point" : `${n} fixed points`);

const FAMILIES: Record<string, Family> = {
  "saddle-node": {
    label: "Saddle-node bifurcation",
    formula: "x′ = r + x²",
    f: (x, r) => r + x * x,
    r: { min: -2, max: 1, step: 0.125, start: -1 },
    xmin: -2,
    xmax: 2,
    fmax: 3,
    note: (r) =>
      r < 0
        ? `For r < 0 there are two fixed points, −√(−r) = ${fmt(-Math.sqrt(-r))} (stable) and √(−r) = ${fmt(Math.sqrt(-r))} (unstable).`
        : r === 0
          ? "At r = 0 the two fixed points have merged into one half-stable point at the origin."
          : "For r > 0 there are no fixed points: the parabola has lifted off the axis, and every solution runs off to +∞, slowly through the bottleneck near x = 0.",
  },
  transcritical: {
    label: "Transcritical bifurcation",
    formula: "x′ = rx − x²",
    f: (x, r) => r * x - x * x,
    r: { min: -2, max: 2, step: 0.125, start: -1 },
    xmin: -2.5,
    xmax: 2.5,
    fmax: 3,
    note: (r) =>
      r === 0
        ? "At r = 0 the fixed points x = 0 and x = r coincide, in a half-stable point."
        : `The fixed points are 0 and r = ${fmt(r)}; the ${r < 0 ? "origin is stable and r unstable" : "origin is unstable and r stable"}. They pass through each other at r = 0 and exchange stability.`,
  },
  pitchfork: {
    label: "Supercritical pitchfork",
    formula: "x′ = rx − x³",
    f: (x, r) => r * x - x * x * x,
    r: { min: -2, max: 2, step: 0.125, start: 1 },
    xmin: -2,
    xmax: 2,
    fmax: 3,
    note: (r) =>
      r <= 0
        ? "For r ≤ 0 the origin is the only fixed point, and it is stable (at r = 0 only weakly: solutions decay like 1/√t, not exponentially)."
        : `For r > 0 the origin is unstable and two stable fixed points ±√r = ±${fmt(Math.sqrt(r))} have appeared symmetrically.`,
  },
  subcritical: {
    label: "Subcritical pitchfork",
    formula: "x′ = rx + x³ − x⁵",
    f: (x, r) => r * x + x ** 3 - x ** 5,
    r: { min: -0.5, max: 0.5, step: 0.03125, start: -0.125 },
    xmin: -1.6,
    xmax: 1.6,
    fmax: 0.8,
    note: (r) =>
      r < -0.25
        ? "For r < −1/4 the origin is the only fixed point, and it is stable."
        : r < 0
          ? "For −1/4 < r < 0 the stable origin is surrounded by two unstable points and, further out, two stable large-amplitude states: three attractors coexist, and which one a solution reaches depends on where it starts."
          : "For r ≥ 0 the origin is unstable and every solution jumps to one of the large-amplitude states. Lowering r again, the system stays there until r = −1/4: hysteresis.",
  },
  imperfect: {
    label: "Imperfect pitchfork",
    formula: "x′ = h + rx − x³",
    f: (x, r, h) => h + r * x - x * x * x,
    r: { min: -2, max: 2, step: 0.125, start: 1.5 },
    q: { name: "h", min: -1, max: 1, step: 0.125, start: 0.25 },
    xmin: -2,
    xmax: 2,
    fmax: 3,
    note: (r, h, fixed) => {
      const hc = r > 0 ? 2 * (r / 3) ** 1.5 : 0;
      return `There ${fixed.length === 1 ? "is" : "are"} ${count(fixed.length)}. ${
        r > 0 ? `For this r, three fixed points exist exactly when |h| < 2(r/3)^(3/2) = ${fmt(hc)}.` : "For r ≤ 0 there is only one fixed point whatever h is."
      } The two curves h = ±2(r/3)^(3/2) meet in a cusp at the origin of the (r, h) plane.`;
    },
  },
  budworm: {
    label: "The spruce budworm",
    formula: "x′ = rx(1 − x/k) − x²/(1 + x²)",
    f: (x, r, k) => r * x * (1 - x / k) - (x * x) / (1 + x * x),
    r: { min: 0.05, max: 1, step: 0.025, start: 0.45 },
    q: { name: "k", min: 2, max: 14, step: 0.5, start: 9 },
    xmin: 0,
    xmax: 15,
    fmax: 1.5,
    note: (r, k, fixed) => {
      const stable = fixed.filter((z) => z > 1e-6);
      return `Apart from the unstable point x = 0, there ${stable.length === 1 ? "is" : "are"} ${count(stable.length)}${
        stable.length === 3
          ? `: a low refuge level ${fmt(stable[0], 2)} and a high outbreak level ${fmt(stable[2], 2)}, both stable, separated by an unstable threshold ${fmt(stable[1], 2)}`
          : stable.length === 1
            ? `, at ${fmt(stable[0], 2)}, ${stable[0] < 1.5 ? "a refuge level" : "an outbreak level"}`
            : ""
      }. ${k < 3 * Math.sqrt(3) ? "For k < 3√3 ≈ 5.196 there is never more than one, so no outbreak jump can happen." : "For k > 3√3 the sweep in r shows a window of bistability, with a jump to outbreak at its right end."}`;
    },
  },
};

/** Strogatz chapter 3: the graph of f(x, r) with its phase line at the chosen r, and the bifurcation diagram of fixed points against r (filled stable, open unstable). */
export function BifurcationLine({ form = "saddle-node" }: Record<string, string>) {
  const F = FAMILIES[form] ?? FAMILIES["saddle-node"];
  const [ri, setR] = useState(Math.round((F.r.start - F.r.min) / F.r.step));
  const [qi, setQ] = useState(F.q ? Math.round((F.q.start - F.q.min) / F.q.step) : 0);
  const r = F.r.min + ri * F.r.step;
  const q = F.q ? F.q.min + qi * F.q.step : 0;
  const f = (x: number) => F.f(x, r, q);
  const fixed = zeros(f, F.xmin, F.xmax, 1600, 1e-7);
  const kinds = fixed.map((z) => lineKind(f, z));

  // The diagram: fixed points for 160 values of r, coloured by stability.
  const diagram: { r: number; x: number; stable: boolean }[] = [];
  for (let i = 0; i <= 160; i++) {
    const rr = F.r.min + ((F.r.max - F.r.min) * i) / 160;
    const g = (x: number) => F.f(x, rr, q);
    for (const z of zeros(g, F.xmin, F.xmax, 800, 1e-7)) diagram.push({ r: rr, x: z, stable: lineKind(g, z) === "stable" });
  }
  const nr = Math.round((F.r.max - F.r.min) / F.r.step);
  const nq = F.q ? Math.round((F.q.max - F.q.min) / F.q.step) : 0;

  return (
    <Viz label={F.label}>
      <Controls>
        <Stepper label="r" value={ri} min={0} max={nr} onChange={setR} format={(v) => fmt(F.r.min + v * F.r.step, 3)} />
        {F.q ? <Stepper label={F.q.name} value={qi} min={0} max={nq} onChange={setQ} format={(v) => fmt(F.q!.min + v * F.q!.step, 3)} /> : null}
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Plot xmin={F.xmin} xmax={F.xmax} ymin={-F.fmax} ymax={F.fmax} width={320} height={260} label={`The graph of f for ${F.formula} at r = ${fmt(r)}, with its fixed points.`}>
          {(s) => (
            <>
              <path d={curve(f, F.xmin, F.xmax, s, 500, 50)} fill="none" stroke="var(--link)" strokeWidth={2} />
              {fixed.map((z, i) => (
                <circle key={i} cx={s.x(z)} cy={s.y(0)} r={5} fill={kinds[i] === "stable" ? "currentColor" : "var(--canvas)"} stroke="currentColor" strokeWidth={1.5} />
              ))}
            </>
          )}
        </Plot>
        <Plot xmin={F.r.min} xmax={F.r.max} ymin={F.xmin} ymax={F.xmax} width={320} height={260} label={`Bifurcation diagram: fixed points of ${F.formula} against r${F.q ? `, with ${F.q.name} = ${fmt(q)}` : ""}.`}>
          {(s) => (
            <>
              {diagram.map((d, i) => (
                <circle key={i} cx={s.x(d.r)} cy={s.y(d.x)} r={1.6} fill={d.stable ? "var(--success)" : "var(--canvas)"} stroke={d.stable ? "var(--success)" : "var(--error)"} strokeWidth={0.8} />
              ))}
              <line x1={s.x(r)} x2={s.x(r)} y1={s.y(F.xmin)} y2={s.y(F.xmax)} stroke="currentColor" strokeDasharray="4 4" opacity={0.6} />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        {F.formula}, r = {fmt(r)}
        {F.q ? `, ${F.q.name} = ${fmt(q)}` : ""}. {F.note(r, q, fixed)} In the diagram, stable branches are solid green and unstable ones open red; the dashed line marks the current r.
      </Readout>
    </Viz>
  );
}
