"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Taylor coefficients of e^(−1/x²) about a ≠ 0, via exp of a power series: if E = exp(V) then n eₙ = Σ k vₖ eₙ₋ₖ. */
function coeffs(a: number, N: number): number[] {
  const v: number[] = [0];
  for (let k = 1; k <= N; k++) v.push((-(k + 1) * Math.pow(-1 / a, k)) / (a * a));
  const e: number[] = [Math.exp(-1 / (a * a))];
  for (let n = 1; n <= N; n++) {
    let s = 0;
    for (let k = 1; k <= n; k++) s += k * v[k] * e[n - k];
    e.push(s / n);
  }
  return e;
}

/** Pugh chapter 3 and Rudin exercise 8.1: e^(−1/x²) is smooth and flat at 0, so its Taylor series at 0 is zero; about a > 0 the Taylor series converges to it only for |x − a| < a. */
export function FlatFunction() {
  const [a10, setA10] = useState(0);
  const [N, setN] = useState(10);
  const a = a10 / 10;
  const f = (x: number) => (x === 0 ? 0 : Math.exp(-1 / (x * x)));
  const d = a === 0 ? Array.from({ length: N + 1 }, () => 0) : coeffs(a, N);
  const S = (x: number) => {
    let s = 0;
    let p = 1;
    for (let n = 0; n <= N; n++) {
      s += d[n] * p;
      p *= x - a;
    }
    return s;
  };
  const xmin = -3;
  const xmax = 3;
  const xs = Array.from({ length: 601 }, (_, i) => xmin + ((xmax - xmin) * i) / 600);
  const clip = (y: number) => Math.max(-0.4, Math.min(1.2, y));
  const x1 = 1.5;
  return (
    <Viz label="A smooth function that is not analytic">
      <Controls>
        <Stepper label="centre a" value={a10} min={0} max={25} onChange={setA10} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="terms up to N" value={N} min={1} max={30} onChange={setN} />
      </Controls>
      <Plot xmin={xmin} xmax={xmax} ymin={-0.4} ymax={1.2} width={480} height={260} label={`e to the −1/x², dashed, and its Taylor polynomial of degree ${N} about a = ${fmt(a, 1)}.`}>
        {(s) => (
          <>
            {a > 0 && <rect x={s.x(0)} y={s.y(1.2)} width={s.x(2 * a > xmax ? xmax : 2 * a) - s.x(0)} height={s.y(-0.4) - s.y(1.2)} fill="var(--success)" opacity={0.1} />}
            <polyline points={xs.map((x) => `${s.x(x)},${s.y(f(x))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
            <polyline points={xs.map((x) => `${s.x(x)},${s.y(clip(S(x)))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            <circle cx={s.x(a)} cy={s.y(f(a))} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {a === 0
          ? "At a = 0 every derivative vanishes, so every Taylor polynomial is the zero polynomial. The Taylor series converges everywhere, to the wrong function."
          : `About a = ${fmt(a, 1)} the Taylor series converges to the function on (0, ${fmt(2 * a, 1)}), shaded: its radius is a, the distance to the bad point 0. At x = ${x1}: partial sum ${fmt(S(x1), 5)}, true value ${fmt(f(x1), 5)}.`}
      </Readout>
    </Viz>
  );
}
