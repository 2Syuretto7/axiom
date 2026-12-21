"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { FieldArrows, type V2 } from "./field";

/** Smooth step: 0 on [0, 0.15], 1 on [0.85, 1], built from e^(−1/t). */
function bump(t: number): number {
  const e = (u: number) => (u > 0 ? Math.exp(-1 / u) : 0);
  const u = (t - 0.15) / 0.7;
  return e(u) / (e(u) + e(1 - u));
}
function bumpDeriv(t: number): number {
  const h = 1e-5;
  return (bump(t + h) - bump(t - h)) / (2 * h);
}

/** φ as a function of the polar angle θ in (−π/2, 3π/2]: rising from 0 to 1 across the right half-plane, falling back across the left. Its derivative dφ/dθ. */
function phiPrime(theta: number): number {
  if (theta <= Math.PI / 2) return bumpDeriv((theta + Math.PI / 2) / Math.PI) / Math.PI;
  return -bumpDeriv((3 * Math.PI / 2 - theta) / Math.PI) / Math.PI;
}

/** Munkres 40.3 for X = R² − 0, U = X minus the positive y-axis, V = X minus the negative y-axis, A = U ∩ V the two open half-planes x < 0 and x > 0. A closed 0-form f on A is a constant c₀ on the left half-plane and c₁ on the right. The map δ sends it to the closed 1-form f dφ on A, extended by 0, where φ is 0 near the negative y-axis and 1 near the positive one. Its integral round any circle about 0 is c₁ − c₀, so δ(f) is exact exactly when f is constant. */
export function MayerVietorisBump() {
  const [c0, setC0] = useState(0);
  const [c1, setC1] = useState(1);
  const [r10, setR10] = useState(12);
  const R = r10 / 10;
  const F: V2 = (x, y) => {
    const r2 = x * x + y * y;
    if (r2 < 1e-6 || Math.abs(x) < 1e-9) return [0, 0];
    let th = Math.atan2(y, x);
    if (th < -Math.PI / 2) th += 2 * Math.PI;
    const c = x > 0 ? c1 : c0;
    const k = c * phiPrime(th);
    return [(-k * y) / r2, (k * x) / r2];
  };
  const box: [number, number, number, number] = [-2, 2, -2, 2];
  const val = c1 - c0;
  return (
    <Viz label="The Mayer–Vietoris map on the punctured plane">
      <Controls>
        <Stepper label="value c₀ of f on the left half-plane" value={c0} min={-3} max={3} step={1} onChange={setC0} />
        <Stepper label="value c₁ of f on the right half-plane" value={c1} min={-3} max={3} step={1} onChange={setC1} />
        <Stepper label="radius of the circle" value={r10} min={3} max={18} step={1} onChange={setR10} format={(t) => fmt(t / 10, 1)} />
      </Controls>
      <Plot xmin={-2} xmax={2} ymin={-2} ymax={2} width={420} height={420} label={`The coefficient field of the 1-form δ(f) = f dφ, with f = ${c0} on the left half-plane and ${c1} on the right. It vanishes near both halves of the y-axis. The dashed half-lines are the ones removed from U (above) and from V (below), and the circle has radius ${fmt(R, 1)}.`}>
        {(s) => (
          <>
            <FieldArrows s={s} F={F} box={box} n={15} opacity={0.6} />
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(0)} y2={s.y(2)} stroke="var(--error)" strokeDasharray="6 4" strokeWidth={2.5} />
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(0)} y2={s.y(-2)} stroke="var(--success)" strokeDasharray="6 4" strokeWidth={2.5} />
            <circle cx={s.x(0)} cy={s.y(0)} r={Math.abs(s.x(R) - s.x(0))} fill="none" stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(0)} cy={s.y(0)} r={4} fill="var(--ink)" />
          </>
        )}
      </Plot>
      <Readout>
        {`Going anticlockwise round the circle, φ rises from 0 to 1 across the right half-plane and falls back from 1 to 0 across the left, so ∫ δ(f) = c₁·1 + c₀·(−1) = ${c1} − (${c0}) = ${val}, whatever the radius. ${val === 0 ? "Since the integral is 0 and f is constant, δ(f) = c₀ dφ is exact: constants are the 0-forms that count as exact, and δ sends them to exact forms." : "Since the integral is not 0, δ(f) is closed but not exact on R² − 0, so the class of f in H⁰(A) is sent to a nonzero class in H¹(R² − 0)."}`}
      </Readout>
    </Viz>
  );
}
