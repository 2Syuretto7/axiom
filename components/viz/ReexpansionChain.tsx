"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Taylor coefficients of 1/(1 + x²) about a: d_n = −Im(1/(i − a)^(n+1)). */
function coeffs(a: number, N: number): number[] {
  // w = i − a = −a + i; we need powers of 1/w = conj(w)/|w|².
  const m2 = a * a + 1;
  const ur = -a / m2;
  const ui = -1 / m2;
  const out: number[] = [];
  let pr = ur;
  let pi = ui;
  for (let n = 0; n <= N; n++) {
    out.push(-pi);
    const nr = pr * ur - pi * ui;
    const ni = pr * ui + pi * ur;
    pr = nr;
    pi = ni;
  }
  return out;
}

/** Rudin 8.4 and 8.5: f(x) = 1/(1 + x²) is analytic on all of ℝ, but each power series for it converges only on an interval of radius √(1 + a²), the distance from a to the complex poles ±i. */
export function ReexpansionChain() {
  const [a10, setA10] = useState(0);
  const [N, setN] = useState(12);
  const a = a10 / 10;
  const R = Math.sqrt(1 + a * a);
  const d = coeffs(a, N);
  const S = (x: number) => {
    let s = 0;
    let p = 1;
    for (let n = 0; n <= N; n++) {
      s += d[n] * p;
      p *= x - a;
    }
    return s;
  };
  const f = (x: number) => 1 / (1 + x * x);
  const xmin = -4;
  const xmax = 4;
  const xs = Array.from({ length: 641 }, (_, i) => xmin + ((xmax - xmin) * i) / 640);
  const clip = (y: number) => Math.max(-0.6, Math.min(1.6, y));
  let err = 0;
  for (let i = 0; i <= 200; i++) {
    const x = a - 0.7 * R + (1.4 * R * i) / 200;
    err = Math.max(err, Math.abs(S(x) - f(x)));
  }
  return (
    <Viz label="Re-expanding 1/(1 + x²) about different centres">
      <Controls>
        <Stepper label="centre a" value={a10} min={-30} max={30} onChange={setA10} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="terms up to N" value={N} min={1} max={40} onChange={setN} />
      </Controls>
      <Plot xmin={xmin} xmax={xmax} ymin={-0.6} ymax={1.6} width={480} height={280} label={`The function 1/(1 + x²), dashed, and its Taylor polynomial of degree ${N} about a = ${fmt(a, 1)}, with the interval of convergence (a − R, a + R) shaded, R = ${fmt(R, 3)}.`}>
        {(s) => (
          <>
            <rect x={s.x(Math.max(xmin, a - R))} y={s.y(1.6)} width={s.x(Math.min(xmax, a + R)) - s.x(Math.max(xmin, a - R))} height={s.y(-0.6) - s.y(1.6)} fill="var(--success)" opacity={0.1} />
            <polyline points={xs.map((x) => `${s.x(x)},${s.y(f(x))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
            <polyline points={xs.map((x) => `${s.x(x)},${s.y(clip(S(x)))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            <circle cx={s.x(a)} cy={s.y(f(a))} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`About a = ${fmt(a, 1)} the series has radius R = √(1 + a²) = ${fmt(R, 3)}, the distance from a to ±i. Largest error on the middle 70% of the interval: ${fmt(err, 5)}. Moving a sweeps the intervals across all of ℝ, so the function is analytic everywhere, although no single series represents it everywhere.`}
      </Readout>
    </Viz>
  );
}
