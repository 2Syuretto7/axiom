"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

/** Solve AᵀP + PA = −E for the symmetric 2 × 2 matrix P = [[p, q], [q, r]]; null if the system is singular. */
export function lyapunov(a: number, b: number, c: number, d: number): [number, number, number] | null {
  // 2a p + 2c q = −1;  b p + (a + d) q + c r = 0;  2b q + 2d r = −1.
  const M = [
    [2 * a, 2 * c, 0, -1],
    [b, a + d, c, 0],
    [0, 2 * b, 2 * d, -1],
  ];
  for (let i = 0; i < 3; i++) {
    let piv = i;
    for (let j = i + 1; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[piv][i])) piv = j;
    if (Math.abs(M[piv][i]) < 1e-12) return null;
    [M[i], M[piv]] = [M[piv], M[i]];
    for (let j = 0; j < 3; j++) {
      if (j === i) continue;
      const f = M[j][i] / M[i][i];
      for (let k = i; k < 4; k++) M[j][k] -= f * M[i][k];
    }
  }
  return [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]];
}

/** Arnold section 22: for a linear system whose eigenvalues all have negative real part there is a positive quadratic form whose level sets every phase curve crosses inwards. Here P solves AᵀP + PA = −E, so the derivative of V = xᵀPx along solutions is −|x|². */
export function LyapunovLevels({ a: a0 = "-1", b: b0 = "3", c: c0 = "-0.5", d: d0 = "-1" }: Record<string, string>) {
  const [a2, setA] = useState(Math.round(2 * Number(a0)));
  const [b2, setB] = useState(Math.round(2 * Number(b0)));
  const [c2, setC] = useState(Math.round(2 * Number(c0)));
  const [d2, setD] = useState(Math.round(2 * Number(d0)));
  const a = a2 / 2;
  const b = b2 / 2;
  const c = c2 / 2;
  const d = d2 / 2;
  const T = a + d;
  const D = a * d - b * c;
  const stable = T < 0 && D > 0;
  const P = lyapunov(a, b, c, d);
  const posdef = P !== null && P[0] > 0 && P[0] * P[2] - P[1] * P[1] > 0;
  const F = (p: Pt): Pt => [a * p[0] + b * p[1], c * p[0] + d * p[1]];
  const traj = rk2(F, [2.6, 0.4], 0.02, 1500, 40);
  const L = 3;
  const levels = posdef && P ? [0.25, 1, 2.25, 4, 6.25].map((k) => k * Math.max(P[0], P[2])) : [];
  const ellipse = (k: number): Pt[] => {
    const out: Pt[] = [];
    if (!P) return out;
    for (let i = 0; i <= 120; i++) {
      const th = (2 * Math.PI * i) / 120;
      const ux = Math.cos(th);
      const uy = Math.sin(th);
      const rho = Math.sqrt(k / (P[0] * ux * ux + 2 * P[1] * ux * uy + P[2] * uy * uy));
      out.push([rho * ux, rho * uy]);
    }
    return out;
  };
  const clip = (list: Pt[]): Pt[] => list.map(([x, y]) => [Math.max(-9, Math.min(9, x)), Math.max(-9, Math.min(9, y))]);
  return (
    <Viz label="A quadratic Lyapunov function">
      <Controls>
        <Stepper label="a" value={a2} min={-6} max={6} onChange={setA} format={(n) => fmt(n / 2, 1)} />
        <Stepper label="b" value={b2} min={-6} max={6} onChange={setB} format={(n) => fmt(n / 2, 1)} />
        <Stepper label="c" value={c2} min={-6} max={6} onChange={setC} format={(n) => fmt(n / 2, 1)} />
        <Stepper label="d" value={d2} min={-6} max={6} onChange={setD} format={(n) => fmt(n / 2, 1)} />
      </Controls>
      <Plot xmin={-L} xmax={L} ymin={-L} ymax={L} width={360} height={360} label={`Level curves of V = xᵀPx and a phase curve of x' = ax + by, y' = cx + dy with a = ${a}, b = ${b}, c = ${c}, d = ${d}.`}>
        {(s) => (
          <>
            {levels.map((k) => (
              <polyline key={k} points={pts(ellipse(k), s)} fill="none" stroke="var(--success)" strokeWidth={1.2} />
            ))}
            <polyline points={pts(clip(traj), s)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            <circle cx={s.x(2.6)} cy={s.y(0.4)} r={3} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        trace = {fmt(T, 2)}, determinant = {fmt(D, 2)}.{" "}
        {stable && posdef && P
          ? `Both eigenvalues have negative real part. Solving AᵀP + PA = −E gives P = [[${fmt(P[0], 3)}, ${fmt(P[1], 3)}], [${fmt(P[1], 3)}, ${fmt(P[2], 3)}]], which is positive definite, so V = xᵀPx is a Lyapunov function: along every solution dV/dt = −(x² + y²) < 0. The green ellipses are level curves of V; the blue phase curve crosses each of them inwards and never comes back out, even where it moves away from the origin in the ordinary distance.`
          : P
            ? `Not every eigenvalue has negative real part, and the solution P = [[${fmt(P[0], 3)}, ${fmt(P[1], 3)}], [${fmt(P[1], 3)}, ${fmt(P[2], 3)}]] of AᵀP + PA = −E is not positive definite: no ellipses fence the motion in, and the blue curve escapes or fails to settle.`
            : "The equation AᵀP + PA = −E has no unique solution here, because two eigenvalues add up to zero (λ1 + λ2 = trace = 0, or an eigenvalue is 0). The origin is not asymptotically stable."}
      </Readout>
    </Viz>
  );
}
