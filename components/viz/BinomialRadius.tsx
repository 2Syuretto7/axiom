"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Apostol 9.21: the binomial series Σ C(α, n) xⁿ converges to (1 + x)^α on (−1, 1); at x = 1 it converges exactly when α > −1. */
export function BinomialRadius() {
  const [a4, setA4] = useState(2);
  const [N, setN] = useState(8);
  const alpha = a4 / 4;
  const coef: number[] = [1];
  for (let n = 1; n <= N; n++) coef.push((coef[n - 1] * (alpha - n + 1)) / n);
  const S = (x: number) => {
    let s = 0;
    let p = 1;
    for (let n = 0; n <= N; n++) {
      s += coef[n] * p;
      p *= x;
    }
    return s;
  };
  const f = (x: number) => Math.pow(1 + x, alpha);
  const xmin = -1;
  const xmax = 1.6;
  const ymin = -1;
  const ymax = 4;
  const xs = Array.from({ length: 521 }, (_, i) => xmin + ((xmax - xmin) * i) / 520);
  const clip = (y: number) => Math.max(ymin, Math.min(ymax, y));
  const fx = xs.filter((x) => x > -0.995 || alpha >= 0);
  const at1 = S(1);
  return (
    <Viz label="The binomial series">
      <Controls>
        <Stepper label="exponent α" value={a4} min={-10} max={14} onChange={setA4} format={(v) => fmt(v / 4, 2)} />
        <Stepper label="terms up to N" value={N} min={1} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={xmin} xmax={xmax} ymin={ymin} ymax={ymax} width={480} height={280} label={`(1 + x) to the power ${fmt(alpha, 2)}, dashed, and the binomial partial sum of degree ${N}. The series converges to the function on (−1, 1), shaded.`}>
        {(s) => (
          <>
            <rect x={s.x(-1)} y={s.y(ymax)} width={s.x(1) - s.x(-1)} height={s.y(ymin) - s.y(ymax)} fill="var(--success)" opacity={0.1} />
            <polyline points={fx.map((x) => `${s.x(x)},${s.y(clip(f(x)))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
            <polyline points={xs.map((x) => `${s.x(x)},${s.y(clip(S(x)))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Readout>
        {`At x = 0.5: partial sum ${fmt(S(0.5), 5)}, true value ${fmt(f(0.5), 5)}. At x = 1: partial sum ${fmt(at1, 4)}, while 2^α = ${fmt(f(1), 4)}. ${Number.isInteger(alpha) && alpha >= 0 ? "For a nonnegative integer α the series is a polynomial and converges everywhere." : alpha > -1 ? "Since α > −1 the series converges at x = 1, slowly, and by Abel's theorem its sum is 2^α." : "Since α ≤ −1 the terms at x = 1 do not tend to 0, so the series diverges there."}`}
      </Readout>
    </Viz>
  );
}
