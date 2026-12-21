"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const QS: Record<string, { label: string; q: (t: number) => number; text: string }> = {
  constant: { label: "q = 1", q: () => 1, text: "q(t) = 1" },
  growing: { label: "q = 1 + t/4", q: (t) => 1 + t / 4, text: "q(t) = 1 + t/4" },
  fading: { label: "q = 4/(1 + t)", q: (t) => 4 / (1 + t), text: "q(t) = 4/(1 + t)" },
};

const T = 30;
const STEPS = 3000;

/** Fourth-order Runge–Kutta for x'' + q(t)x = 0 on [0, T], returning the samples of x. */
function solve(q: (t: number) => number, x0: number, v0: number): number[] {
  const h = T / STEPS;
  const xs = [x0];
  let x = x0;
  let v = v0;
  for (let i = 0; i < STEPS; i++) {
    const t = i * h;
    const k1x = v;
    const k1v = -q(t) * x;
    const k2x = v + (h / 2) * k1v;
    const k2v = -q(t + h / 2) * (x + (h / 2) * k1x);
    const k3x = v + (h / 2) * k2v;
    const k3v = -q(t + h / 2) * (x + (h / 2) * k2x);
    const k4x = v + h * k3v;
    const k4v = -q(t + h) * (x + h * k3x);
    x += (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    xs.push(x);
  }
  return xs;
}

/** The zeros of a sampled solution, by linear interpolation between sign changes (t = 0 counted if x(0) = 0). */
function zerosOf(xs: number[]): number[] {
  const h = T / STEPS;
  const out: number[] = [];
  if (xs[0] === 0) out.push(0);
  for (let i = 0; i < xs.length - 1; i++) {
    if (xs[i] !== 0 && xs[i] * xs[i + 1] <= 0 && xs[i + 1] !== xs[i]) out.push((i + xs[i] / (xs[i] - xs[i + 1])) * h);
  }
  return out;
}

/** Arnold section 27.7: Sturm's theorems for x'' + q(t)x = 0. The zeros of two independent solutions interlace, and raising q to Q > q puts a zero of every solution of the new equation between any two zeros of the old one. */
export function SturmZeros({ q = "growing" }: Record<string, string>) {
  const [key, setKey] = useState(QS[q] ? q : "growing");
  const [theta, setTheta] = useState(6);
  const [d4, setD] = useState(0);
  const qf = QS[key].q;
  const delta = d4 / 4;
  const th = (theta * Math.PI) / 12;
  const a = solve(qf, 0, 1);
  const b = solve(qf, Math.sin(th), Math.cos(th));
  const c = delta > 0 ? solve((t) => qf(t) + delta, 0, 1) : null;
  const za = zerosOf(a);
  const zb = zerosOf(b);
  const zc = c ? zerosOf(c) : [];
  const Y = Math.max(1.2, ...a.map(Math.abs), ...b.map(Math.abs)) * 1.05;
  const line = (xs: number[], s: { x: (v: number) => number; y: (v: number) => number }) =>
    xs
      .filter((_, i) => i % 5 === 0)
      .map((x, j) => `${s.x((j * 5 * T) / STEPS).toFixed(1)},${s.y(Math.max(-Y, Math.min(Y, x))).toFixed(1)}`)
      .join(" ");
  // Check interlacing: between consecutive zeros of a there is exactly one zero of b (when b is independent of a).
  let interlaced = true;
  for (let i = 0; i + 1 < za.length; i++) {
    const n = zb.filter((z) => z > za[i] + 1e-6 && z < za[i + 1] - 1e-6).length;
    if (n !== 1) interlaced = false;
  }
  let compared = true;
  if (c)
    for (let i = 0; i + 1 < za.length; i++) {
      if (!zc.some((z) => z > za[i] + 1e-6 && z < za[i + 1] - 1e-6)) compared = false;
    }
  const gaps = za.slice(1).map((z, i) => z - za[i]);
  return (
    <Viz label="Sturm's theorems on zeros">
      <Controls>
        <Choice label="coefficient" options={Object.entries(QS).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="second solution's phase (degrees)" value={theta} min={1} max={11} onChange={setTheta} format={(n) => String(n * 15)} />
        <Stepper label="raise q by" value={d4} min={0} max={12} onChange={setD} format={(n) => fmt(n / 4, 2)} />
      </Controls>
      <Plot xmin={0} xmax={T} ymin={-Y} ymax={Y} width={540} height={260} label={`Solutions of x'' + q(t)x = 0 with ${QS[key].text}, and their zeros.`}>
        {(s) => (
          <>
            <polyline points={line(a, s)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            <polyline points={line(b, s)} fill="none" stroke="var(--error)" strokeWidth={1.4} strokeDasharray="5 3" />
            {c ? <polyline points={line(c, s)} fill="none" stroke="var(--success)" strokeWidth={1.4} /> : null}
            {za.map((z, i) => (
              <circle key={`a${i}`} cx={s.x(z)} cy={s.y(0)} r={3.2} fill="var(--link)" />
            ))}
            {zb.map((z, i) => (
              <circle key={`b${i}`} cx={s.x(z)} cy={s.y(0)} r={2.6} fill="var(--error)" />
            ))}
            {zc.map((z, i) => (
              <rect key={`c${i}`} x={s.x(z) - 2.5} y={s.y(0) + 5} width={5} height={5} fill="var(--success)" />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {QS[key].text}. Solid blue: the solution with x(0) = 0, x&apos;(0) = 1, with {za.length} zeros on [0, {T}]; their gaps run from {fmt(gaps[0] ?? 0, 2)} to {fmt(gaps[gaps.length - 1] ?? 0, 2)}. Dashed red: an independent solution, started at phase {theta * 15} degrees.{" "}
        {interlaced ? "Between any two consecutive blue zeros there is exactly one red zero: the zeros interlace." : "The zeros fail to interlace here, which should not happen; try another phase."}{" "}
        {c
          ? `Green: the solution of x'' + (q + ${fmt(delta, 2)})x = 0 with the same start, with ${zc.length} zeros (squares). ${compared ? "Every gap between blue zeros contains a green zero: the larger coefficient oscillates faster." : "Some blue gap has no green zero, which the comparison theorem forbids; the step size is too coarse here."}`
          : "Raise q to compare with a stiffer equation."}
      </Readout>
    </Viz>
  );
}
