"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts } from "./ode";

type Example = {
  label: string;
  text: string;
  h: (x: number, v: number) => number;
  x0: Pt;
  two: (t: number, e: number) => number;
  regular: (t: number, e: number) => number;
  envelope?: (t: number, e: number) => number;
};

const EXAMPLES: Record<string, Example> = {
  damped: {
    label: "damped",
    text: "x″ + 2εx′ + x = 0, x(0) = 0, x′(0) = 1",
    h: (_x, v) => 2 * v,
    x0: [0, 1],
    two: (t, e) => Math.exp(-e * t) * Math.sin(t),
    regular: (t, e) => Math.sin(t) - e * t * Math.sin(t),
    envelope: (t, e) => Math.exp(-e * t),
  },
  vanderpol: {
    label: "van der Pol",
    text: "x″ + ε(x² − 1)x′ + x = 0, x(0) = 1, x′(0) = 0",
    h: (x, v) => (x * x - 1) * v,
    x0: [1, 0],
    two: (t, e) => (2 / Math.sqrt(1 + 3 * Math.exp(-e * t))) * Math.cos(t),
    regular: (t, e) => Math.cos(t) + e * ((3 / 8) * t * Math.cos(t) - (1 / 32) * Math.sin(3 * t) - (9 / 32) * Math.sin(t)),
    envelope: (t, e) => 2 / Math.sqrt(1 + 3 * Math.exp(-e * t)),
  },
  duffing: {
    label: "Duffing",
    text: "x″ + x + εx³ = 0, x(0) = 1, x′(0) = 0",
    h: (x) => x * x * x,
    x0: [1, 0],
    two: (t, e) => Math.cos((1 + (3 / 8) * e) * t),
    regular: (t, e) => Math.cos(t) + e * (-(3 / 8) * t * Math.sin(t) + (1 / 32) * (Math.cos(3 * t) - Math.cos(t))),
  },
};

/** Strogatz section 7.6: weakly nonlinear oscillators x″ + x + εh(x, x′) = 0. Regular perturbation theory x ≈ x₀ + εx₁ produces secular terms like t sin t and fails once t is of order 1/ε. Two-timing, with a fast time τ = t and a slow time T = εt, removes the resonant terms and stays accurate. */
export function TwoTiming({ example = "damped" }: Record<string, string>) {
  const [key, setKey] = useState(EXAMPLES[example] ? example : "damped");
  const [k, setK] = useState(2);
  const E = EXAMPLES[key];
  const e = k / 20;
  const tmax = 50;
  const h = 0.01;
  const exact: Pt[] = [];
  let [x, v] = E.x0;
  const G = (a: number, b: number): Pt => [b, -a - e * E.h(a, b)];
  let errTwo = 0;
  let errReg = 0;
  for (let i = 0; i <= tmax / h; i++) {
    const t = i * h;
    if (i % 4 === 0) exact.push([t, x]);
    errTwo = Math.max(errTwo, Math.abs(x - E.two(t, e)));
    errReg = Math.max(errReg, Math.abs(x - E.regular(t, e)));
    const k1 = G(x, v);
    const k2 = G(x + (h / 2) * k1[0], v + (h / 2) * k1[1]);
    const k3 = G(x + (h / 2) * k2[0], v + (h / 2) * k2[1]);
    const k4 = G(x + h * k3[0], v + h * k3[1]);
    x += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    v += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
  }
  const sample = (f: (t: number) => number): Pt[] => Array.from({ length: 1001 }, (_, i) => [(tmax * i) / 1000, f((tmax * i) / 1000)] as Pt);
  const two = sample((t) => E.two(t, e));
  const reg = sample((t) => E.regular(t, e)).map(([t, y]) => [t, Math.max(-3.5, Math.min(3.5, y))] as Pt);
  const env = E.envelope ? sample((t) => E.envelope!(t, e)) : null;
  return (
    <Viz label="Two-timing a weakly nonlinear oscillator">
      <Controls>
        <Choice label="oscillator" options={Object.entries(EXAMPLES).map(([value, w]) => ({ value, label: w.label }))} value={key} onChange={setKey} />
        <Stepper label="ε" value={k} min={1} max={6} onChange={setK} format={(w) => fmt(w / 20, 2)} />
      </Controls>
      <Plot xmin={0} xmax={tmax} ymin={-3} ymax={3} width={560} height={300} label={`Numerical solution of ${E.text} (blue), the two-timing approximation (green) and regular perturbation theory (red).`}>
        {(s) => (
          <>
            <polyline points={pts(reg, s)} fill="none" stroke="var(--error)" strokeWidth={1.2} />
            {env && <polyline points={pts(env, s)} fill="none" stroke="var(--success)" strokeWidth={1} strokeDasharray="4 3" />}
            <polyline points={pts(two, s)} fill="none" stroke="var(--success)" strokeWidth={1.4} />
            <polyline points={pts(exact, s)} fill="none" stroke="var(--link)" strokeWidth={1.4} strokeOpacity={0.8} />
          </>
        )}
      </Plot>
      <Readout>
        {E.text}, ε = {fmt(e, 2)}. Largest error of the two-timing approximation for 0 ≤ t ≤ 50: {fmt(errTwo, 3)}.{" "}
        {key === "vanderpol"
          ? `The amplitude r(T) = 2/√(1 + 3e^(−T)) grows to the limit cycle radius 2 on the slow time T = εt. Regular perturbation theory is off by up to ${fmt(errReg, 3)}: its secular term t cos t grows without bound.`
          : `Regular perturbation theory is off by up to ${fmt(errReg, 3)}: its secular term t sin t grows without bound.`}
        {key === "duffing" ? " The hardening spring raises the frequency to about 1 + 3ε/8." : ""}
      </Readout>
    </Viz>
  );
}
