"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Strogatz sections 10.6 and 10.7: universality and renormalisation for the logistic map. The superstable parameters R_n, at which ½ lies on a cycle of period 2ⁿ, are found by bisection on f^(2ⁿ)(½) − ½. Their spacings shrink by Feigenbaum's δ ≈ 4.669, and the graphs of f^(2ⁿ) near x = ½, magnified by (−α)ⁿ with α ≈ 2.5029, converge to a universal function. */
export function PeriodDoublingScaling() {
  const [n, setN] = useState(3);
  const F = (r: number, y: number, m: number) => {
    let x = y + 0.5;
    for (let i = 0; i < m; i++) x = r * x * (1 - x);
    return x - 0.5;
  };
  const R: number[] = [2, 1 + Math.sqrt(5)];
  for (let j = 2; j <= 7; j++) {
    const guess = R[j - 1] + (R[j - 1] - R[j - 2]) / 4.669;
    const span = (R[j - 1] - R[j - 2]) / 15;
    let lo = guess - span;
    let hi = guess + span;
    const g = (r: number) => F(r, 0, 2 ** j);
    const glo = g(lo);
    for (let it = 0; it < 80; it++) {
      const mid = (lo + hi) / 2;
      if (Math.sign(g(mid)) === Math.sign(glo)) lo = mid;
      else hi = mid;
    }
    R.push((lo + hi) / 2);
  }
  const alpha = 2.502907875;
  const curves = Array.from({ length: n + 1 }, (_, j) => {
    const sc = (-alpha) ** j;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 240; i++) {
      const y = -0.6 + (1.2 * i) / 240;
      pts.push([y, sc * F(R[j], y / sc, 2 ** j)]);
    }
    return pts;
  });
  const ratios = R.slice(2).map((v, i) => (R[i + 1] - R[i]) / (v - R[i + 1]));
  return (
    <Viz label="Period doubling and renormalisation">
      <Controls>
        <Stepper label="levels shown n" value={n} min={0} max={5} onChange={setN} />
      </Controls>
      <Plot xmin={-0.6} xmax={0.6} ymin={-0.9} ymax={0.3} width={440} height={440} label="Rescaled graphs of the 2 to the n th iterate of the logistic map at its superstable parameters, which converge to a universal shape.">
        {(s) => (
          <>
            {curves.map((pts, j) => (
              <polyline key={j} points={pts.map(([a, b]) => `${s.x(a).toFixed(1)},${s.y(Math.max(-5, Math.min(5, b))).toFixed(1)}`).join(" ")} fill="none" stroke={j === n ? "var(--link)" : "currentColor"} strokeOpacity={j === n ? 1 : 0.3} strokeWidth={j === n ? 1.8 : 1} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        The curves are y ↦ (−α)ʲ(f^(2ʲ)(½ + y/(−α)ʲ) − ½) at r = R_j for j = 0, …, {n}, with x measured from ½; the latest is blue. They converge to a single universal function. Superstable parameters: {R.slice(0, 7).map((v, j) => `R${j} = ${fmt(v, 6)}`).join(", ")}. Successive ratios (R_(n−1) − R_(n−2))/(R_n − R_(n−1)): {ratios.slice(0, 5).map((v) => fmt(v, 3)).join(", ")}, approaching δ = 4.669….
      </Readout>
    </Viz>
  );
}
