"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "power" | "series" | "wiggle" | "hump";

const geomSum = (x: number, n: number) => {
  let s = 0;
  for (let k = 0; k <= n; k++) s += (x * x) / Math.pow(1 + x * x, k);
  return s;
};

const EX: Record<Key, { name: string; xmin: number; xmax: number; ymin: number; ymax: number; fn: (x: number, n: number) => number; limit: (x: number) => number; extra?: (x: number, n: number) => number }> = {
  power: { name: "fₙ(x) = xⁿ on [0, 1]", xmin: 0, xmax: 1, ymin: -0.1, ymax: 1.2, fn: (x, n) => Math.pow(x, n), limit: (x) => (x < 1 ? 0 : 1) },
  series: { name: "Σ x²/(1 + x²)ᵏ, k = 0..n (Rudin 7.3)", xmin: -1, xmax: 1, ymin: -0.1, ymax: 2.2, fn: geomSum, limit: (x) => (x === 0 ? 0 : 1 + x * x) },
  wiggle: { name: "fₙ(x) = sin(nx)/√n and its derivative (Rudin 7.5)", xmin: 0, xmax: 2 * Math.PI, ymin: -4, ymax: 4, fn: (x, n) => Math.sin(n * x) / Math.sqrt(n), limit: () => 0, extra: (x, n) => Math.sqrt(n) * Math.cos(n * x) },
  hump: { name: "fₙ(x) = nx(1 − x²)ⁿ on [0, 1] (Rudin 7.6)", xmin: 0, xmax: 1, ymin: -0.2, ymax: 5, fn: (x, n) => n * x * Math.pow(1 - x * x, n), limit: () => 0 },
};

/** Rudin 7.2 to 7.6 and Apostol section 9.2: pointwise limits can lose continuity, derivatives and integrals. */
export function PointwiseFailures() {
  const [key, setKey] = useState<Key>("power");
  const [n, setN] = useState(5);
  const ex = EX[key];
  const N = 600;
  const xs = Array.from({ length: N + 1 }, (_, i) => ex.xmin + ((ex.xmax - ex.xmin) * i) / N);
  let note = "";
  if (key === "power") note = `Each xⁿ is continuous, the limit jumps from 0 to 1 at x = 1. The supremum of |xⁿ − 0| over [0, 1) is 1 for every n, since xⁿ → 1 as x → 1: the convergence is not uniform.`;
  if (key === "series") note = `Every partial sum is continuous and equals 0 at x = 0, but the sum is 1 + x² for x ≠ 0. The gap between the limit and the n-th partial sum is (1 + x²)⁻ⁿ, whose supremum over x ≠ 0 is 1 for every n.`;
  if (key === "wiggle") note = `fₙ → 0 uniformly (|fₙ| ≤ 1/√n = ${fmt(1 / Math.sqrt(n), 3)}), but the derivative √n cos(nx), in green, grows without bound: fₙ′(0) = √n = ${fmt(Math.sqrt(n), 3)}.`;
  if (key === "hump") note = `fₙ(x) → 0 for every x, but ∫₀¹ fₙ = n/(2n + 2) = ${fmt(n / (2 * n + 2), 4)}, which tends to ½, not to 0. The hump moves left and grows taller.`;
  return (
    <Viz label="What pointwise convergence loses">
      <Controls>
        <Choice label="Example" value={key} onChange={(k) => setKey(k)} options={(Object.keys(EX) as Key[]).map((k) => ({ value: k, label: EX[k].name }))} />
        <Stepper label="n" value={n} min={1} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={ex.xmin} xmax={ex.xmax} ymin={ex.ymin} ymax={ex.ymax} width={480} height={300} label={`${ex.name} for n = ${n}, with the pointwise limit.`}>
        {(s) => {
          const pts = xs.map((x) => `${s.x(x)},${s.y(Math.max(ex.ymin, Math.min(ex.ymax, ex.fn(x, n))))}`).join(" ");
          const lim = xs.filter((x) => key !== "power" || x < 1).filter((x) => key !== "series" || x !== 0).map((x) => `${s.x(x)},${s.y(ex.limit(x))}`).join(" ");
          const extra = ex.extra ? xs.map((x) => `${s.x(x)},${s.y(Math.max(ex.ymin, Math.min(ex.ymax, ex.extra!(x, n))))}`).join(" ") : null;
          return (
            <>
              {key === "hump" ? <polygon points={`${s.x(0)},${s.y(0)} ${pts} ${s.x(1)},${s.y(0)}`} fill="var(--link)" opacity={0.15} /> : null}
              <polyline points={lim} fill="none" stroke="var(--error)" strokeWidth={2} strokeDasharray="5 4" />
              {key === "power" ? <circle cx={s.x(1)} cy={s.y(1)} r={3.5} fill="var(--error)" /> : null}
              {key === "series" ? <circle cx={s.x(0)} cy={s.y(0)} r={3.5} fill="var(--error)" /> : null}
              {extra ? <polyline points={extra} fill="none" stroke="var(--success)" strokeWidth={1.2} /> : null}
              <polyline points={pts} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            </>
          );
        }}
      </Plot>
      <Readout>{note}</Readout>
    </Viz>
  );
}
