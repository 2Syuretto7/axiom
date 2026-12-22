"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { Phi, phi } from "./prob";

type Kind = "die" | "loaded" | "rare" | "ends" | "geom";
const PMF: Record<Kind, number[]> = {
  die: [0, 1, 1, 1, 1, 1, 1].map((v) => v / 6),
  loaded: [0, 0.05, 0.05, 0.1, 0.1, 0.1, 0.6],
  rare: [0.95, 0.05],
  ends: [0.4, 0.05, 0.05, 0.05, 0.45],
  geom: Array.from({ length: 25 }, (_, k) => 0.5 ** (k + 1)),
};

/** Blitzstein and Hwang, section 10.3: the exact distribution of a sum, by convolution, against the bell curve. */
export function BellFromSums() {
  const [kind, setKind] = useState<Kind>("loaded");
  const [n, setN] = useState(3);
  const one = PMF[kind];
  const total = one.reduce((a, b) => a + b, 0);
  const p1 = one.map((v) => v / total);
  const mu = p1.reduce((s, v, k) => s + k * v, 0);
  const sd = Math.sqrt(p1.reduce((s, v, k) => s + (k - mu) ** 2 * v, 0));
  let p = [1];
  for (let i = 0; i < n; i++) {
    const q = new Array(p.length + p1.length - 1).fill(0);
    p.forEach((a, j) => p1.forEach((b, k) => (q[j + k] += a * b)));
    p = q;
  }
  const m = n * mu;
  const s0 = sd * Math.sqrt(n);
  const bars = p.map((v, k) => ({ z: (k - m) / s0, h: v * s0 })).filter((b) => Math.abs(b.z) < 4);
  const top = Math.max(0.5, ...bars.map((b) => b.h)) * 1.08;
  const cdf: number[] = [];
  for (const v of p) cdf.push((cdf[cdf.length - 1] ?? 0) + v);
  const worst = Math.max(...cdf.map((F, k) => Math.abs(F - Phi((k + 0.5 - m) / s0))));
  return (
    <Viz label="sums turn into bells">
      <Controls>
        <Choice
          label="each term"
          value={kind}
          onChange={setKind}
          options={[
            { value: "die", label: "fair die" },
            { value: "loaded", label: "loaded die" },
            { value: "ends", label: "mostly the ends" },
            { value: "geom", label: "geometric" },
            { value: "rare", label: "one in twenty" },
          ]}
        />
        <Stepper label="number of terms" value={n} min={1} max={100} step={n < 10 ? 1 : 10} onChange={setN} />
      </Controls>
      <Chart x={[-4, 4]} y={[0, top]} label="Distribution of the standardised sum, with the normal density" height={260}>
        {(s) => (
          <>
            {bars.map((b) => (
              <rect key={b.z} x={s.x(b.z - 0.46 / s0)} width={Math.max(0.7, s.x(b.z + 0.46 / s0) - s.x(b.z - 0.46 / s0))} y={s.y(b.h)} height={s.y(0) - s.y(b.h)} fill="var(--link)" opacity={0.65} />
            ))}
            <path d={curve(phi, -4, 4, s)} fill="none" stroke="var(--error)" strokeWidth={2.2} />
          </>
        )}
      </Chart>
      <Readout>
        The sum of {n} {n === 1 ? "term" : "terms"} has mean {m.toFixed(2)} and standard deviation {s0.toFixed(2)}. It is shown in standard units: minus the mean, divided by the standard deviation. The normal curve, with the continuity correction, gives P(S ≤ k) with an error of at most {worst.toFixed(4)}.
      </Readout>
    </Viz>
  );
}
