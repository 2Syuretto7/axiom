"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "exp" | "tan" | "gauss";
const EX: Record<Key, { name: string; F: (t: number, y: number) => number; y0: number; exact: (t: number) => number; ymin: number; ymax: number }> = {
  exp: { name: "y′ = y, y(0) = 1", F: (_t, y) => y, y0: 1, exact: Math.exp, ymin: -0.5, ymax: 4 },
  tan: { name: "y′ = 1 + y², y(0) = 0", F: (_t, y) => 1 + y * y, y0: 0, exact: Math.tan, ymin: -4, ymax: 4 },
  gauss: { name: "y′ = −2ty, y(0) = 1", F: (t, y) => -2 * t * y, y0: 1, exact: (t) => Math.exp(-t * t), ymin: -0.5, ymax: 1.5 },
};

/** Pugh section 4.5 (Theorem 25, Picard's theorem): the iterates γₖ₊₁(t) = y₀ + ∫₀ᵗ F(s, γₖ(s)) ds, starting from the constant y₀, converge uniformly to the solution on a short enough interval. */
export function PicardIterates() {
  const [key, setKey] = useState<Key>("exp");
  const [k, setK] = useState(3);
  const [h10, setH10] = useState(12);
  const h = h10 / 10;
  const ex = EX[key];
  const N = 600;
  const ts = Array.from({ length: N + 1 }, (_, i) => -h + (2 * h * i) / N);
  const mid = N / 2;
  const iterate = (g: number[]) => {
    const out = new Array(N + 1).fill(ex.y0);
    const dt = (2 * h) / N;
    for (let i = mid + 1; i <= N; i++) out[i] = out[i - 1] + 0.5 * dt * (ex.F(ts[i - 1], g[i - 1]) + ex.F(ts[i], g[i]));
    for (let i = mid - 1; i >= 0; i--) out[i] = out[i + 1] - 0.5 * dt * (ex.F(ts[i + 1], g[i + 1]) + ex.F(ts[i], g[i]));
    return out;
  };
  const its: number[][] = [new Array(N + 1).fill(ex.y0)];
  for (let j = 0; j < k; j++) its.push(iterate(its[its.length - 1]));
  const last = its[its.length - 1];
  let err = 0;
  ts.forEach((t, i) => {
    const e = ex.exact(t);
    if (Number.isFinite(e) && Math.abs(t) < Math.PI / 2 - 0.01) err = Math.max(err, Math.abs(last[i] - e));
  });
  const clip = (y: number) => Math.max(ex.ymin, Math.min(ex.ymax, y));
  return (
    <Viz label="Picard iteration">
      <Controls>
        <Choice label="Equation" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((q) => ({ value: q, label: EX[q].name }))} />
        <Stepper label="iterations" value={k} min={0} max={12} onChange={setK} />
        <Stepper label="interval half-width h" value={h10} min={2} max={15} onChange={setH10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-h} xmax={h} ymin={ex.ymin} ymax={ex.ymax} width={480} height={300} label={`Picard iterates 0 to ${k} for ${ex.name} on [−${fmt(h, 1)}, ${fmt(h, 1)}], with the exact solution.`}>
        {(s) => (
          <>
            {its.map((g, j) => (
              <polyline key={j} points={ts.map((t, i) => `${s.x(t)},${s.y(clip(g[i]))}`).join(" ")} fill="none" stroke={j === its.length - 1 ? "var(--link)" : "currentColor"} strokeWidth={j === its.length - 1 ? 1.8 : 1} opacity={j === its.length - 1 ? 1 : 0.25} />
            ))}
            <polyline points={ts.filter((t) => key !== "tan" || Math.abs(t) < 1.5).map((t) => `${s.x(t)},${s.y(clip(ex.exact(t)))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={1.5} strokeDasharray="5 4" />
          </>
        )}
      </Plot>
      <Readout>
        {`After ${k} iteration${k === 1 ? "" : "s"}, the largest error on the interval is ${fmt(err, 4)}. ${key === "exp" ? "The iterates are exactly the Taylor polynomials 1 + t + ⋯ + tᵏ/k! of eᵗ." : key === "tan" ? "The solution tan t blows up at ±π/2 ≈ ±1.571: Picard's theorem is local, and on intervals reaching near the blow-up the iterates converge slowly or not at all." : "The iterates are the Taylor polynomials of e^(−t²), gaining one term in t² each step."}`}
      </Readout>
    </Viz>
  );
}
