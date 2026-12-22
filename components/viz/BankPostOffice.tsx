"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { expDraw, lgamma, rng } from "./prob";

/** Blitzstein and Hwang, section 8.5: two gamma waits; the total and the fraction are independent. */
export function BankPostOffice() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [seed, setSeed] = useState(1);
  const u = rng(seed * 7);
  const draw = (k: number) => Array.from({ length: k }, () => expDraw(u, 1)).reduce((s, v) => s + v, 0);
  const pts = Array.from({ length: 700 }, () => {
    const x = draw(a);
    const y = draw(b);
    return [x + y, x / (x + y)];
  });
  const mean = (f: (p: number[]) => number) => pts.reduce((s, p) => s + f(p), 0) / pts.length;
  const mt = mean((p) => p[0]);
  const mw = mean((p) => p[1]);
  const r = mean((p) => (p[0] - mt) * (p[1] - mw)) / Math.sqrt(mean((p) => (p[0] - mt) ** 2) * mean((p) => (p[1] - mw) ** 2));
  const long = pts.filter((p) => p[0] > a + b);
  const short = pts.filter((p) => p[0] <= a + b);
  const avg = (l: number[][]) => l.reduce((s, p) => s + p[1], 0) / l.length;
  const T = 16;
  const w = (p: number) => Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + (a - 1) * Math.log(p) + (b - 1) * Math.log(1 - p));
  return (
    <Viz label="the bank and the post office">
      <Controls>
        <Stepper label="customers ahead at the bank, a" value={a} min={1} max={6} onChange={setA} />
        <Stepper label="at the post office, b" value={b} min={1} max={6} onChange={setB} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          700 new days
        </button>
      </Controls>
      <Chart x={[0, T]} y={[0, 1]} label="Total waiting time against the fraction spent at the bank" height={270}>
        {(s) => (
          <>
            {pts
              .filter((p) => p[0] < T)
              .map((p, i) => (
                <circle key={i} cx={s.x(p[0])} cy={s.y(p[1])} r={2} fill="var(--link)" opacity={0.55} />
              ))}
            <line x1={s.x(0)} x2={s.x(T)} y1={s.y(a / (a + b))} y2={s.y(a / (a + b))} stroke="var(--error)" strokeWidth={1.5} />
          </>
        )}
      </Chart>
      <Chart x={[0, 1]} y={[0, 3.2]} label="Density of the fraction" height={140}>
        {(s) => <path d={curve(w, 0.002, 0.998, s, 300, 6)} fill="none" stroke="var(--error)" strokeWidth={2} />}
      </Chart>
      <Readout>
        Across: the total wait T, with mean {a + b}. Up: the fraction W of it spent at the bank, whose density Beta({a}, {b}) is below. Mean fraction on days with a long total: {avg(long).toFixed(3)}; on days with a short one: {avg(short).toFixed(3)}; in theory {(a / (a + b)).toFixed(3)} in both. Correlation {r.toFixed(2).replace("-0.00", "0.00")}.
      </Readout>
    </Viz>
  );
}
