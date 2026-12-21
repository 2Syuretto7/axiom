"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "smooth" | "damped" | "wiggle";
const CASES: Record<Key, { name: string; f: (x: number) => number; points: (n: number) => number[]; ymin: number; ymax: number; note: (sum: number, n: number) => string }> = {
  smooth: {
    name: "sin(3πx)",
    f: (x) => Math.sin(3 * Math.PI * x),
    points: (n) => Array.from({ length: n + 1 }, (_, k) => k / n),
    ymin: -1.2,
    ymax: 1.2,
    note: () => "The sums approach the total variation 6 as the partition is refined: the function rises by 1, falls by 2, rises by 2 and falls by 1.",
  },
  damped: {
    name: "x² cos(1/x)",
    f: (x) => (x === 0 ? 0 : x * x * Math.cos(1 / x)),
    points: (n) => [0, ...Array.from({ length: n }, (_, k) => 1 / ((n - k) * Math.PI)), 1],
    ymin: -0.15,
    ymax: 0.6,
    note: () => "Partition points at the turning points 1/(kπ). The oscillations shrink like 1/k², so the sums of |Δf| converge: the function has bounded variation (its derivative is bounded by 3 on (0, 1]).",
  },
  wiggle: {
    name: "x cos(π/(2x))",
    f: (x) => (x === 0 ? 0 : x * Math.cos(Math.PI / (2 * x))),
    points: (n) => [0, ...Array.from({ length: 2 * n }, (_, k) => 1 / (2 * n - k))],
    ymin: -0.6,
    ymax: 0.6,
    note: (sum, n) => `Apostol's partition 0, 1/(2n), 1/(2n − 1), …, 1/2, 1. The sum is exactly 1 + 1/2 + ⋯ + 1/n = ${fmt(sum, 4)} for n = ${n}, which grows without bound: f is continuous but not of bounded variation.`,
  },
};

/** Apostol sections 6.3 and 6.4 (Definition 6.4, Theorem 6.6, Examples 1 and 2 after Theorem 6.7, Definition 6.8): the sum Σ|Δfₖ| over a partition, drawn as the vertical legs of a zig-zag. A function has bounded variation when these sums stay bounded however the partition is chosen. */
export function VariationSums() {
  const [key, setKey] = useState<Key>("wiggle");
  const [n, setN] = useState(6);
  const C = CASES[key];
  const xs = C.points(n);
  const ys = xs.map(C.f);
  let sum = 0;
  for (let k = 1; k < xs.length; k++) sum += Math.abs(ys[k] - ys[k - 1]);
  return (
    <Viz label="sums of absolute increments over a partition">
      <Controls>
        <Choice label="Function on [0, 1]" value={key} onChange={setKey} options={(Object.keys(CASES) as Key[]).map((k) => ({ value: k, label: CASES[k].name }))} />
        <Stepper label="n" value={n} min={1} max={40} onChange={setN} />
      </Controls>
      <Plot xmin={-0.02} xmax={1.02} ymin={C.ymin} ymax={C.ymax} width={480} height={300} label={`The graph of ${C.name} with ${xs.length} partition points; the vertical red segments have total length ${fmt(sum, 4)}.`}>
        {(s) => (
          <>
            <path d={curve(C.f, 0.0005, 1, s, 1600)} fill="none" stroke="currentColor" strokeWidth={1.2} opacity={0.55} />
            <polyline points={xs.map((x, k) => `${s.x(x)},${s.y(ys[k])}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} />
            {xs.slice(1).map((x, k) => (
              <line key={k} x1={s.x(x)} x2={s.x(x)} y1={s.y(ys[k])} y2={s.y(ys[k + 1])} stroke="var(--error)" strokeWidth={2.5} opacity={0.8} />
            ))}
            {xs.map((x, k) => (
              <circle key={k} cx={s.x(x)} cy={s.y(ys[k])} r={2.5} fill="var(--link)" />
            ))}
          </>
        )}
      </Plot>
      <Readout>{`Σ|Δfₖ| = ${fmt(sum, 4)} over ${xs.length - 1} subintervals. ${C.note(sum, n)}`}</Readout>
    </Viz>
  );
}
