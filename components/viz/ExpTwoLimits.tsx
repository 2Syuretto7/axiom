"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Rudin 3.30, 3.31 and 8.6: the exponential as the sum of xⁿ/n! and as the limit of (1 + x/n)ⁿ. The series converges far faster. */
export function ExpTwoLimits() {
  const [n, setN] = useState(5);
  const [x10, setX10] = useState(10);
  const x0 = x10 / 10;
  const S = (x: number) => {
    let s = 0;
    let t = 1;
    for (let k = 0; k <= n; k++) {
      s += t;
      t *= x / (k + 1);
    }
    return s;
  };
  const P = (x: number) => (1 + x / n > 0 ? Math.pow(1 + x / n, n) : 0);
  const xmin = -3;
  const xmax = 3;
  const ymin = -1;
  const ymax = 20;
  const xs = Array.from({ length: 481 }, (_, i) => xmin + ((xmax - xmin) * i) / 480);
  const clip = (y: number) => Math.max(ymin, Math.min(ymax, y));
  const line = (g: (x: number) => number, s: { x: (v: number) => number; y: (v: number) => number }) => xs.map((x) => `${s.x(x)},${s.y(clip(g(x)))}`).join(" ");
  return (
    <Viz label="Two roads to the exponential">
      <Controls>
        <Stepper label="n" value={n} min={1} max={30} onChange={setN} />
        <Stepper label="x" value={x10} min={-30} max={30} onChange={setX10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={xmin} xmax={xmax} ymin={ymin} ymax={ymax} width={480} height={280} label={`The exponential, dashed; the partial sum of the series up to xⁿ/n! with n = ${n}, solid; and (1 + x/n)ⁿ, in red.`}>
        {(s) => (
          <>
            <polyline points={line(Math.exp, s)} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
            <polyline points={line(S, s)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            <polyline points={line(P, s)} fill="none" stroke="var(--error)" strokeWidth={1.6} />
            <line x1={s.x(x0)} x2={s.x(x0)} y1={s.y(ymin)} y2={s.y(ymax)} stroke="currentColor" opacity={0.3} />
          </>
        )}
      </Plot>
      <Readout>
        {`At x = ${fmt(x0, 1)}: e^x = ${fmt(Math.exp(x0), 6)}. Series up to n = ${n}: error ${fmt(Math.abs(S(x0) - Math.exp(x0)), 8)}. (1 + x/n)ⁿ: error ${fmt(Math.abs(P(x0) - Math.exp(x0)), 6)}. The series error falls like |x|ⁿ⁺¹/(n + 1)!, the product error only like x²eˣ/(2n).`}
      </Readout>
    </Viz>
  );
}
