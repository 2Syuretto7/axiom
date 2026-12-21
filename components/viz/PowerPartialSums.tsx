"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "geom" | "lorentz" | "log" | "exp";
const EX: Record<Key, { name: string; coef: (n: number) => number; f: (x: number) => number; R: number; xmin: number; xmax: number; ymin: number; ymax: number; note: string }> = {
  geom: { name: "1/(1 − x) = Σ xⁿ", coef: () => 1, f: (x) => 1 / (1 - x), R: 1, xmin: -1.5, xmax: 1.5, ymin: -2, ymax: 6, note: "The function blows up at x = 1, so the radius cannot exceed 1." },
  lorentz: { name: "1/(1 + x²) = Σ (−1)ᵏ x²ᵏ", coef: (n) => (n % 2 === 1 ? 0 : n % 4 === 0 ? 1 : -1), f: (x) => 1 / (1 + x * x), R: 1, xmin: -1.5, xmax: 1.5, ymin: -1, ymax: 2, note: "The function is smooth on all of ℝ, yet the radius is 1: the obstruction is the complex poles ±i, at distance 1 from 0." },
  log: { name: "log(1 + x) = Σ (−1)ⁿ⁺¹ xⁿ/n", coef: (n) => (n === 0 ? 0 : (n % 2 === 1 ? 1 : -1) / n), f: (x) => Math.log(1 + x), R: 1, xmin: -1, xmax: 1.5, ymin: -3, ymax: 1.5, note: "At x = 1 the series still converges, to log 2, by Abel's theorem; at x = −1 it diverges." },
  exp: { name: "eˣ = Σ xⁿ/n!", coef: (n) => { let p = 1; for (let k = 2; k <= n; k++) p *= k; return 1 / p; }, f: Math.exp, R: Infinity, xmin: -4, xmax: 4, ymin: -5, ymax: 30, note: "The radius is infinite: convergence is uniform on every bounded interval, but not on ℝ." },
};

/** Rudin 8.1, Apostol 9.20 to 9.22 and Pugh Theorem 11: a power series converges uniformly on [−r, r] for every r below its radius R, but in general not on (−R, R). */
export function PowerPartialSums() {
  const [key, setKey] = useState<Key>("geom");
  const [N, setN] = useState(6);
  const [r100, setR100] = useState(80);
  const ex = EX[key];
  const r = Number.isFinite(ex.R) ? (r100 / 100) * ex.R : (r100 / 100) * 4;
  const S = (x: number) => {
    let s = 0;
    for (let n = 0; n <= N; n++) s += ex.coef(n) * Math.pow(x, n);
    return s;
  };
  const xs = Array.from({ length: 601 }, (_, i) => ex.xmin + ((ex.xmax - ex.xmin) * i) / 600);
  let err = 0;
  for (let i = 0; i <= 400; i++) {
    const x = -r + (2 * r * i) / 400;
    if (x <= -1 && key === "log") continue;
    err = Math.max(err, Math.abs(S(x) - ex.f(x)));
  }
  const clip = (y: number) => Math.max(ex.ymin, Math.min(ex.ymax, y));
  return (
    <Viz label="Partial sums of a power series">
      <Controls>
        <Choice label="Series" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((k) => ({ value: k, label: EX[k].name }))} />
        <Stepper label="terms up to N" value={N} min={1} max={40} onChange={setN} />
        <Stepper label={Number.isFinite(ex.R) ? "r as % of R" : "r (×4%)"} value={r100} min={10} max={100} step={5} onChange={setR100} />
      </Controls>
      <Plot xmin={ex.xmin} xmax={ex.xmax} ymin={ex.ymin} ymax={ex.ymax} width={480} height={300} label={`The partial sum up to degree ${N} of ${ex.name}, with the interval [−r, r] shaded for r = ${fmt(r, 2)}.`}>
        {(s) => (
          <>
            <rect x={s.x(Math.max(ex.xmin, -r))} y={s.y(ex.ymax)} width={s.x(Math.min(ex.xmax, r)) - s.x(Math.max(ex.xmin, -r))} height={s.y(ex.ymin) - s.y(ex.ymax)} fill="var(--success)" opacity={0.1} />
            <polyline points={xs.filter((x) => (key !== "geom" || Math.abs(x - 1) > 0.02) && (key !== "log" || x > -0.98)).map((x) => `${s.x(x)},${s.y(clip(ex.f(x)))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
            <polyline points={xs.map((x) => `${s.x(x)},${s.y(clip(S(x)))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Readout>
        {`Radius of convergence R = ${Number.isFinite(ex.R) ? ex.R : "∞"}. Largest error of the degree-${N} partial sum on [−${fmt(r, 2)}, ${fmt(r, 2)}]: ${fmt(err, 4)}. ${ex.note}`}
      </Readout>
    </Viz>
  );
}
