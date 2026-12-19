"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

/** Probability that k people all have different birthdays among n equally likely days. */
function distinct(n: number, k: number): number {
  let p = 1;
  for (let j = 0; j < k; j++) p *= (n - j) / n;
  return p;
}

/** Lovász 2.5: e^{-k(k-1)/(2(n-k+1))} <= P(all different) <= e^{-k(k-1)/(2n)}. */
export function BirthdayBounds() {
  const [n, setN] = useState(366);
  const [k, setK] = useState(23);
  const kmax = 80;
  const kk = Math.min(k, n);
  const exact = distinct(n, kk);
  const upper = Math.exp((-kk * (kk - 1)) / (2 * n));
  const lower = kk <= n ? Math.exp((-kk * (kk - 1)) / (2 * (n - kk + 1))) : 0;
  let half = 1;
  while (half < n && distinct(n, half) > 0.5) half++;
  const curve = (f: (j: number) => number) => {
    const pts: string[] = [];
    for (let j = 1; j <= Math.min(kmax, n); j++) pts.push(`${j},${f(j)}`);
    return pts;
  };
  return (
    <Viz label="the twin paradox">
      <Controls>
        <Stepper label="days n" value={n} min={10} max={1000} onChange={setN} />
        <Stepper label="people k" value={kk} min={1} max={Math.min(kmax, n)} onChange={setK} />
      </Controls>
      <Plot xmin={0} xmax={kmax} ymin={0} ymax={1} height={300} label="probability that all birthdays differ, with Lovász's bounds">
        {(sc) => {
          const path = (pts: string[]) =>
            pts
              .map((p, i) => {
                const [a, b] = p.split(",").map(Number);
                return `${i === 0 ? "M" : "L"}${sc.x(a)},${sc.y(b)}`;
              })
              .join(" ");
          return (
            <>
              <line x1={sc.x(0)} x2={sc.x(kmax)} y1={sc.y(0.5)} y2={sc.y(0.5)} stroke="currentColor" strokeDasharray="3 4" opacity={0.4} />
              <text x={sc.x(1)} y={sc.y(0.5) - 4} fontSize={11} fill="currentColor" opacity={0.7}>
                one half
              </text>
              <path d={path(curve((j) => Math.exp((-j * (j - 1)) / (2 * n))))} fill="none" stroke="var(--link)" strokeDasharray="5 4" />
              <path d={path(curve((j) => Math.exp((-j * (j - 1)) / (2 * (n - j + 1)))))} fill="none" stroke="var(--link)" strokeDasharray="2 3" />
              <path d={path(curve((j) => distinct(n, j)))} fill="none" stroke="var(--error)" strokeWidth={2} />
              <circle cx={sc.x(kk)} cy={sc.y(exact)} r={4} fill="var(--error)" />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`With ${n} equally likely days and ${kk} people, the probability that all birthdays differ (solid curve) is ${n}·${n - 1}···${n - kk + 1} / ${n}^${kk} = ${exact.toFixed(4)}, so a shared birthday has probability ${(1 - exact).toFixed(4)}. Lovász's bounds (dashed curves) give ${lower.toFixed(4)} ≤ ${exact.toFixed(4)} ≤ ${upper.toFixed(4)}. The chance of a shared birthday first exceeds one half at k = ${half}; compare √(2n ln 2) ≈ ${Math.sqrt(2 * n * Math.LN2).toFixed(1)}.`}
      </Readout>
    </Viz>
  );
}
