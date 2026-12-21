"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "recip" | "log" | "root";
const FS: Record<Key, { name: string; f: (x: number) => number; df: (x: number) => number; F: (x: number) => number; note: string }> = {
  recip: {
    name: "f(x) = 1/x",
    f: (x) => 1 / x,
    df: (x) => -1 / (x * x),
    F: (x) => Math.log(x),
    note: "The error integrals converge as n grows, so 1 + 1/2 + ⋯ + 1/n − log n tends to Euler's constant γ ≈ 0.5772.",
  },
  log: {
    name: "f(x) = log x",
    f: Math.log,
    df: (x) => 1 / x,
    F: (x) => x * Math.log(x) - x,
    note: "Here the sum is log n!, and the formula gives log n! = n log n − n + ½ log n + C + o(1), the heart of Stirling's formula.",
  },
  root: {
    name: "f(x) = √x",
    f: Math.sqrt,
    df: (x) => 0.5 / Math.sqrt(x),
    F: (x) => (2 / 3) * Math.pow(x, 1.5),
    note: "The trapezoid correction ½(f(1) + f(n)) captures most of the gap between the sum and the integral; the sawtooth integral is small and converges.",
  },
};

const saw = (x: number) => x - Math.floor(x) - 0.5;

/** Apostol section 7.10 (Theorem 7.13, Euler's summation formula) and exercise 7.8: Σ f(k) for k = 1..n equals ∫₁ⁿ f + ½(f(1) + f(n)) + ∫₁ⁿ (x − ⌊x⌋ − ½) f′(x) dx. The plot shows the error integrand, the sawtooth times f′, whose positive and negative humps nearly cancel. */
export function EulerSummation() {
  const [key, setKey] = useState<Key>("recip");
  const [n, setN] = useState(10);
  const { f, df, F, note } = FS[key];
  let sum = 0;
  for (let k = 1; k <= n; k++) sum += f(k);
  const integral = F(n) - F(1);
  const trap = 0.5 * (f(1) + f(n));
  let err = 0;
  const steps = 400 * (n - 1);
  const h = (n - 1) / Math.max(steps, 1);
  for (let i = 0; i < steps; i++) {
    const x = 1 + (i + 0.5) * h;
    err += saw(x) * df(x) * h;
  }
  const pts: string[] = [];
  let ymax = 0;
  const samples: [number, number][] = [];
  for (let i = 0; i <= 1200; i++) {
    const x = 1 + ((n - 1) * i) / 1200;
    const y = saw(x) * df(x);
    samples.push([x, y]);
    ymax = Math.max(ymax, Math.abs(y));
  }
  ymax = Math.max(ymax * 1.15, 0.05);
  return (
    <Viz label="Euler's summation formula">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FS) as Key[]).map((k) => ({ value: k, label: FS[k].name }))} />
        <Stepper label="n" value={n} min={2} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={1} xmax={n} ymin={-ymax} ymax={ymax} width={480} height={260} label={`The error integrand (x − ⌊x⌋ − ½) f′(x) on [1, ${n}] for ${FS[key].name}.`}>
        {(s) => {
          samples.forEach(([x, y]) => pts.push(`${s.x(x)},${s.y(y)}`));
          return (
            <>
              <line x1={s.x(1)} x2={s.x(n)} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" opacity={0.4} />
              <polyline points={pts.join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`Σ f(k) = ${fmt(sum, 6)}. Integral ∫₁ⁿ f = ${fmt(integral, 6)}, trapezoid correction ½(f(1) + f(n)) = ${fmt(trap, 6)}, sawtooth integral = ${fmt(err, 6)}. Their total is ${fmt(integral + trap + err, 6)}. ${note}${key === "recip" ? ` Here Σ − log n = ${fmt(sum - Math.log(n), 6)}.` : ""}`}
      </Readout>
    </Viz>
  );
}
