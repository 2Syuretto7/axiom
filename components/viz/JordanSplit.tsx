"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "wave" | "jumps" | "damped";
const CASES: Record<Key, { name: string; f: (x: number) => number; ymin: number; ymax: number }> = {
  wave: { name: "sin(3πx)", f: (x) => Math.sin(3 * Math.PI * x), ymin: -1.2, ymax: 6.5 },
  jumps: { name: "x with jumps up at 0.4 and down at 0.7", f: (x) => x + (x > 0.4 ? 0.5 : 0) - (x > 0.7 ? 0.8 : 0), ymin: -0.4, ymax: 2.6 },
  damped: { name: "x² sin(1/x) + x/2", f: (x) => (x === 0 ? 0 : x * x * Math.sin(1 / x)) + x / 2, ymin: -0.2, ymax: 2.2 },
};

const GRID = 4000;

/** Apostol sections 6.6 and 6.7 (Theorems 6.12 and 6.13, exercise 6.7) and Pugh exercise 6.67: the total variation V(x) = V_f(0, x), and the positive and negative variations P and N, with f(x) = f(0) + P(x) − N(x) and V = P + N. All three are increasing, which is the Jordan decomposition. */
export function JordanSplit() {
  const [key, setKey] = useState<Key>("wave");
  const [x100, setX100] = useState(50);
  const { f, ymin, ymax } = CASES[key];
  const xs = Array.from({ length: GRID + 1 }, (_, k) => k / GRID);
  const fv = xs.map(f);
  const V = [0];
  const P = [0];
  const N = [0];
  for (let k = 1; k <= GRID; k++) {
    const d = fv[k] - fv[k - 1];
    V.push(V[k - 1] + Math.abs(d));
    P.push(P[k - 1] + Math.max(d, 0));
    N.push(N[k - 1] + Math.max(-d, 0));
  }
  const pts = (arr: number[], s: { x: (v: number) => number; y: (v: number) => number }) =>
    arr.filter((_, k) => k % 4 === 0).map((v, j) => `${s.x(xs[4 * j])},${s.y(v)}`).join(" ");
  const i = Math.round((x100 / 100) * GRID);
  return (
    <Viz label="the Jordan decomposition of a function of bounded variation">
      <Controls>
        <Choice label="Function on [0, 1]" value={key} onChange={setKey} options={(Object.keys(CASES) as Key[]).map((k) => ({ value: k, label: CASES[k].name }))} />
        <Stepper label="x" value={x100} min={0} max={100} step={5} onChange={setX100} format={(n) => fmt(n / 100, 2)} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={ymin} ymax={ymax} width={480} height={320} label={`The function ${CASES[key].name} (black), its variation function V (blue), and the positive and negative variations P (dashed) and N (red).`}>
        {(s) => (
          <>
            <polyline points={pts(fv, s)} fill="none" stroke="currentColor" strokeWidth={1.8} />
            <polyline points={pts(V, s)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
            <polyline points={pts(P, s)} fill="none" stroke="var(--link)" strokeWidth={1.5} strokeDasharray="6 4" />
            <polyline points={pts(N, s)} fill="none" stroke="var(--error)" strokeWidth={1.5} />
            <line x1={s.x(xs[i])} x2={s.x(xs[i])} y1={s.y(ymin)} y2={s.y(ymax)} stroke="currentColor" opacity={0.3} />
          </>
        )}
      </Plot>
      <Readout>
        {`At x = ${fmt(xs[i], 2)}: f(x) − f(0) = ${fmt(fv[i] - fv[0], 3)}, V(x) = ${fmt(V[i], 3)}, P(x) = ${fmt(P[i], 3)}, N(x) = ${fmt(N[i], 3)}. Check: P − N = f(x) − f(0) and P + N = V. V, P and N never decrease; each jump of f appears as a jump of V of the same size.`}
      </Readout>
    </Viz>
  );
}
