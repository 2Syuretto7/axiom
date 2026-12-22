"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { phi, Phi } from "./prob";

const harmonic = (n: number) => {
  let s = 0;
  for (let i = 1; i <= n; i++) s += 1 / i;
  return s;
};
const normalMax = (n: number) => {
  let s = 0;
  for (let x = 0.005; x < 7; x += 0.01) s += (1 - Phi(x) ** n) * 0.01;
  return s;
};
const LAWS = {
  expo: { label: "exponential, mean 1", hi: 7, excess: (c: number) => Math.exp(-c), exact: harmonic },
  unif: { label: "uniform on (0, 1)", hi: 1.4, excess: (c: number) => (c < 1 ? (1 - c) ** 2 / 2 : 0), exact: (n: number) => n / (n + 1) },
  normal: { label: "positive part of a normal", hi: 4, excess: (c: number) => phi(c) - c * (1 - Phi(c)), exact: normalMax },
} as const;
type Law = keyof typeof LAWS;

/** Ross and Peköz, section 4.6: the bound c + sum of E(X_i - c)+ for the mean of a maximum, as c varies. */
export function ExcessBound() {
  const [law, setLaw] = useState<Law>("expo");
  const [n, setN] = useState(10);
  const [c20, setC] = useState(4);
  const { hi, excess, exact } = LAWS[law];
  const c = (c20 / 20) * (hi * 0.8);
  const f = (x: number) => x + n * excess(x);
  let best = 0;
  for (let x = 0; x <= hi; x += hi / 2000) if (f(x) < f(best)) best = x;
  const top = Math.min(f(0), 2.6 * f(best)) * 1.05;
  return (
    <Viz label="a bound for the largest">
      <Choice label="distribution of each" options={(Object.keys(LAWS) as Law[]).map((k) => ({ value: k, label: LAWS[k].label }))} value={law} onChange={setLaw} />
      <Controls>
        <Stepper label="how many" value={n} min={2} max={50} step={4} onChange={setN} />
        <Stepper label="level c" value={c20} min={0} max={20} format={() => c.toFixed(2)} onChange={setC} />
      </Controls>
      <Chart x={[0, hi]} y={[0, top]} height={230} label="The bound as a function of the level c, and the mean of the maximum if independent">
        {(s) => (
          <>
            <path d={curve(f, 0, hi, s, 200, top)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <line x1={s.x(0)} x2={s.x(hi)} y1={s.y(exact(n))} y2={s.y(exact(n))} stroke="var(--success)" strokeWidth={2} strokeDasharray="6 4" />
            {f(c) <= top && <circle cx={s.x(c)} cy={s.y(f(c))} r={5} fill="var(--error)" />}
          </>
        )}
      </Chart>
      <Readout>
        At level {c.toFixed(2)} the bound is {f(c).toFixed(3)}. The best level is {best.toFixed(2)}, with bound {f(best).toFixed(3)}. For independent variables the mean of the largest is {exact(n).toFixed(3)} (dashed).
      </Readout>
    </Viz>
  );
}
