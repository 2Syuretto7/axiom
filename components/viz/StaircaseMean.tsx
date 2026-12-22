"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type V = { f: (u: number) => number; mean: string; jump?: number };
const S: Record<string, V> = {
  "U squared": { f: (u) => 4 * u * u, mean: "4/3 ≈ 1.3333" },
  "exponential": { f: (u) => -Math.log(1 - u), mean: "1" },
  "half atom, half uniform": { f: (u) => (u < 0.5 ? 0.6 : 1 + 4 * (u - 0.5)), mean: "0.3 + 1 = 1.3", jump: 0.5 },
};

/** Ross and Peköz, section 1.7 and exercise 1.18: simple variables under X, with values in steps of 2^-n and capped at n. */
export function StaircaseMean() {
  const [kind, setKind] = useState("U squared");
  const [n, setN] = useState(1);
  const { f, mean, jump } = S[kind];
  const y = (u: number) => Math.min(Math.floor(2 ** n * f(u) + 1e-12) / 2 ** n, n);
  const M = 800;
  let e = 0;
  for (let i = 0; i < 40000; i++) e += y((i + 0.5) / 40000) / 40000;
  const top = 4;
  const us = Array.from({ length: M }, (_, i) => (i + 0.5) / M);
  return (
    <Viz label="staircases from below">
      <Choice label="variable" options={Object.keys(S).map((k) => ({ value: k, label: k }))} value={kind} onChange={(k) => { setKind(k); setN(1); }} />
      <Controls>
        <Stepper label="fineness n" value={n} min={1} max={7} onChange={setN} />
      </Controls>
      <Chart x={[0, 1]} y={[0, top]} height={260} label="A random variable as a function of the outcome, and a staircase with finitely many values below it">
        {(s) => (
          <>
            {us.map((u) => (
              <rect key={u} x={s.x(u - 0.5 / M)} width={s.x(1 / M) - s.x(0) + 0.3} y={s.y(Math.min(top, y(u)))} height={s.y(0) - s.y(Math.min(top, y(u)))} fill="var(--success)" opacity={0.35} />
            ))}
            <polyline points={us.filter((u) => f(u) <= top && (!jump || u < jump)).map((u) => `${s.x(u)},${s.y(f(u))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
            {jump ? <polyline points={us.filter((u) => u >= jump && f(u) <= top).map((u) => `${s.x(u)},${s.y(f(u))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} /> : null}
          </>
        )}
      </Chart>
      <Readout>
        The outcome u runs from 0 to 1. The staircase takes values in steps of 1/{2 ** n}, never above {n}. Its mean, the green area, is {e.toFixed(4)}. The mean of the variable itself is {mean}.
      </Readout>
    </Viz>
  );
}
