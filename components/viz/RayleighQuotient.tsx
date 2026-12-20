"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

/** Axler 7.29 (real spectral theorem) and 7C (positive operators), Halmos 72: for a symmetric 2 by 2 matrix, the value ⟨Tv, v⟩ on the unit circle is largest and smallest at the orthonormal eigenvectors, and the operator is positive exactly when ⟨Tv, v⟩ is never negative. */
export function RayleighQuotient() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(1);
  const [d, setD] = useState(1);
  const [deg, setDeg] = useState(30);
  const th = (deg * Math.PI) / 180;
  const v = [Math.cos(th), Math.sin(th)];
  const Tv = [a * v[0] + b * v[1], b * v[0] + d * v[1]];
  const q = Tv[0] * v[0] + Tv[1] * v[1];

  const tr = a + d;
  const disc = Math.sqrt((a - d) ** 2 + 4 * b * b);
  const l1 = (tr + disc) / 2;
  const l2 = (tr - disc) / 2;
  let u1: number[];
  if (Math.abs(b) > 1e-12) u1 = [b, l1 - a];
  else u1 = a >= d ? [1, 0] : [0, 1];
  const n1 = Math.hypot(u1[0], u1[1]);
  u1 = [u1[0] / n1, u1[1] / n1];
  const u2 = [-u1[1], u1[0]];
  const R = 5;
  const kind = l2 > 1e-12 ? "positive definite" : l2 > -1e-12 ? "positive (semidefinite) but not invertible" : l1 < -1e-12 ? "negative definite" : "indefinite";

  // Polar curve r(θ) = |⟨T v_θ, v_θ⟩|, drawn solid where the value is positive and dashed where negative.
  const pts: { x: number; y: number; s: number }[] = [];
  for (let i = 0; i <= 360; i += 2) {
    const t = (i * Math.PI) / 180;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const val = a * c * c + 2 * b * c * s + d * s * s;
    pts.push({ x: Math.abs(val) * c, y: Math.abs(val) * s, s: Math.sign(val) });
  }

  return (
    <Viz label="The quadratic form of a self-adjoint operator on the unit circle">
      <Controls>
        <Stepper label="a" value={a} min={-4} max={4} onChange={setA} />
        <Stepper label="b" value={b} min={-3} max={3} onChange={setB} />
        <Stepper label="d" value={d} min={-4} max={4} onChange={setD} />
        <Stepper label="angle of v" value={deg} min={0} max={345} step={15} onChange={setDeg} format={(x) => `${x}°`} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={380} height={380} label="the curve of |⟨Tv, v⟩| over unit vectors v, the eigenvector lines, v and Tv">
          {(sc) => (
            <>
              <circle cx={sc.x(0)} cy={sc.y(0)} r={sc.x(1) - sc.x(0)} fill="none" stroke="currentColor" opacity={0.25} />
              {[u1, u2].map((u, k) => (
                <line key={k} x1={sc.x(-R * u[0])} y1={sc.y(-R * u[1])} x2={sc.x(R * u[0])} y2={sc.y(R * u[1])} stroke={k === 0 ? "var(--link)" : "var(--success)"} strokeDasharray="6 4" opacity={0.8} />
              ))}
              {pts.slice(1).map((p, i) => (
                <line key={`c${i}`} x1={sc.x(pts[i].x)} y1={sc.y(pts[i].y)} x2={sc.x(p.x)} y2={sc.y(p.y)} stroke={p.s >= 0 ? "currentColor" : "var(--error)"} strokeWidth={2} strokeDasharray={p.s >= 0 ? undefined : "3 3"} />
              ))}
              <Arrow s={sc} x0={0} y0={0} x1={v[0]} y1={v[1]} color="currentColor" width={2.4} />
              <Arrow s={sc} x0={0} y0={0} x1={Tv[0]} y1={Tv[1]} color="var(--error)" width={2} dash="4 3" />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        T = [[{a}, {b}], [{b}, {d}]] is symmetric, so it has orthonormal eigenvectors (dashed lines) with eigenvalues {fmt(l1)} (blue) and {fmt(l2)} (green). For the unit vector v at {deg}°, ⟨Tv, v⟩ = {fmt(q)}, which always lies between {fmt(l2)} and {fmt(l1)}: writing v = c₁u₁ + c₂u₂ gives ⟨Tv, v⟩ = {fmt(l1)}c₁² + {fmt(l2)}c₂². The curve shows |⟨Tv, v⟩| in each direction (red dashed where the value is negative); it reaches its extremes along the eigenvectors. This T is {kind}.
      </Readout>
    </Viz>
  );
}
