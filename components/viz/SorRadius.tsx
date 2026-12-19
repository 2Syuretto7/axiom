"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** Spectral radius of SOR for the n × n matrix tridiag(−1, 2, −1), from Young's relation (λ + ω − 1)² = λω²μ² with Jacobi eigenvalues μ = cos kπh. */
function sorRho(n: number, w: number) {
  const h = 1 / (n + 1);
  let r = 0;
  for (let k = 1; k <= n; k++) {
    const mu = Math.cos(k * Math.PI * h);
    const a = w * w * mu * mu;
    // λ² + (2(ω − 1) − a)λ + (ω − 1)² = 0
    const B = 2 * (w - 1) - a;
    const C = (w - 1) * (w - 1);
    const disc = B * B - 4 * C;
    if (disc >= 0) {
      const d = Math.sqrt(disc);
      r = Math.max(r, Math.abs((-B + d) / 2), Math.abs((-B - d) / 2));
    } else r = Math.max(r, Math.sqrt(C));
  }
  return r;
}

/** Strang 7.4 (overrelaxation, Young's formula, statement 7G): the spectral radius of SOR against ω for the second difference matrix, with Jacobi, Gauss–Seidel and the optimal ω marked. */
export function SorRadius() {
  const [n, setN] = useState(21);
  const [w, setW] = useState(1.5);
  const h = 1 / (n + 1);
  const muMax = Math.cos(Math.PI * h);
  const jac = muMax;
  const gs = muMax * muMax;
  const wopt = 2 / (1 + Math.sin(Math.PI * h));
  const ropt = wopt - 1;
  const r = sorRho(n, w);
  const steps = (rho: number) =>
    rho < 1 ? Math.ceil(Math.log(1e-6) / Math.log(rho)) : Infinity;

  return (
    <Viz label="Choosing the overrelaxation factor">
      <Controls>
        <Stepper
          label="n"
          value={n}
          min={3}
          max={60}
          step={1}
          onChange={setN}
        />
        <Stepper
          label="ω"
          value={w}
          min={0.1}
          max={1.95}
          step={0.05}
          onChange={setW}
          format={(v) => fmt(v, 2)}
        />
      </Controls>
      <Plot
        xmin={0}
        xmax={2}
        ymin={0}
        ymax={1.05}
        width={460}
        height={300}
        label="the spectral radius of SOR against ω from 0 to 2, with the Gauss–Seidel value at ω = 1 and the optimal ω marked"
      >
        {(s) => (
          <>
            <path
              d={curve((x) => sorRho(n, x), 0.02, 1.99, s, 400)}
              fill="none"
              stroke="var(--link)"
              strokeWidth={2.5}
            />
            <line
              x1={s.x(0)}
              y1={s.y(jac)}
              x2={s.x(2)}
              y2={s.y(jac)}
              stroke="currentColor"
              strokeDasharray="5 4"
              opacity={0.6}
            />
            <circle cx={s.x(1)} cy={s.y(gs)} r={5} fill="var(--success)" />
            <circle cx={s.x(wopt)} cy={s.y(ropt)} r={5} fill="var(--success)" />
            <circle cx={s.x(w)} cy={s.y(r)} r={6} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        For the second difference matrix of order {n}: Jacobi has ρ = cos πh ={" "}
        {fmt(jac, 4)} (dashed line), Gauss–Seidel ρ = cos²πh = {fmt(gs, 4)}{" "}
        (green, at ω = 1), and the best ω = {fmt(wopt, 4)} gives ρ = ω − 1 ={" "}
        {fmt(ropt, 4)} (green). At your ω = {fmt(w, 2)} (red), ρ = {fmt(r, 4)}.
        Steps to cut the error by 10⁶: Jacobi {steps(jac)}, Gauss–Seidel{" "}
        {steps(gs)}, best SOR {steps(ropt)}, yours{" "}
        {Number.isFinite(steps(r)) ? steps(r) : "never"}. Overshooting the best
        ω is cheaper than undershooting: to the right of the corner the curve
        rises along the straight line ρ = ω − 1.
      </Readout>
    </Viz>
  );
}
