"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "grandi" | "cosine" | "harmonic" | "growing";
const SERIES: Record<Key, { name: string; a: (n: number) => number; ymin: number; ymax: number; note: string }> = {
  grandi: {
    name: "1 − 1 + 1 − 1 + ⋯",
    a: (n) => (n % 2 === 0 ? 1 : -1),
    ymin: -0.5,
    ymax: 1.5,
    note: "The partial sums flip between 1 and 0 for ever; their averages settle at 1/2, the Cesàro sum.",
  },
  cosine: {
    name: "1/2 + cos x + cos 2x + ⋯ at x = 1",
    a: (n) => (n === 0 ? 0.5 : Math.cos(n)),
    ymin: -1.5,
    ymax: 2,
    note: "The terms do not tend to 0, so the series diverges, but the partial sums oscillate boundedly and their averages tend to 0. This is the Dirichlet kernel and its Cesàro mean, the Fejér kernel, at a point away from 0.",
  },
  harmonic: {
    name: "1 − 1/2 + 1/3 − 1/4 + ⋯",
    a: (n) => (n % 2 === 0 ? 1 : -1) / (n + 1),
    ymin: 0.4,
    ymax: 1.1,
    note: "A convergent series: the averages converge too, to the same sum log 2 ≈ 0.6931, but more slowly than the partial sums.",
  },
  growing: {
    name: "1 − 2 + 3 − 4 + ⋯",
    a: (n) => (n % 2 === 0 ? 1 : -1) * (n + 1),
    ymin: -12,
    ymax: 12,
    note: "Here even the averages oscillate, between about 0 and 1/2, so the series is not Cesàro summable. Averaging twice would give 1/4.",
  },
};

/** Apostol 8.25 (Definition 8.47, Examples 1 and 2, Theorem 8.48) and Rudin exercise 3.14: the partial sums sₙ (dots) and their arithmetic means σₙ = (s₀ + ⋯ + sₙ)/(n + 1) (line). */
export function CesaroMeans() {
  const [key, setKey] = useState<Key>("grandi");
  const [N, setN] = useState(30);
  const { a, ymin, ymax, note } = SERIES[key];
  const s: number[] = [];
  const sigma: number[] = [];
  let total = 0;
  let acc = 0;
  for (let n = 0; n <= N; n++) {
    total += a(n);
    s.push(total);
    acc += total;
    sigma.push(acc / (n + 1));
  }
  const clip = (v: number) => Math.max(ymin, Math.min(ymax, v));
  return (
    <Viz label="partial sums and their averages">
      <Controls>
        <Choice label="Series" value={key} onChange={setKey} options={(Object.keys(SERIES) as Key[]).map((k) => ({ value: k, label: SERIES[k].name }))} />
        <Stepper label="terms N" value={N} min={5} max={200} step={5} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={N} ymin={ymin} ymax={ymax} width={480} height={300} label={`Partial sums (dots) and Cesàro means (line) of ${SERIES[key].name} for n up to ${N}.`}>
        {(sc) => (
          <>
            {s.map((v, n) => (
              <circle key={n} cx={sc.x(n)} cy={sc.y(clip(v))} r={N > 80 ? 1.8 : 3} fill="var(--error)" opacity={0.75} />
            ))}
            <polyline points={sigma.map((v, n) => `${sc.x(n)},${sc.y(clip(v))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <Readout>{`s_${N} = ${fmt(s[N], 4)} and σ_${N} = ${fmt(sigma[N], 4)}. ${note}`}</Readout>
    </Viz>
  );
}
