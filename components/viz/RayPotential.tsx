"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { FieldArrows, type V2 } from "./field";

type Key = "exact" | "angle" | "rotation";
type Form = { name: string; PQ: V2; base: [number, number]; region: string; potential?: (x: number, y: number) => number; potentialName?: string };
const FORMS: Record<Key, Form> = {
  exact: { name: "2xy dx + x² dy", PQ: (x, y) => [2 * x * y, x * x], base: [0, 0], region: "the whole plane, star-convex about the origin", potential: (x, y) => x * x * y, potentialName: "x²y" },
  angle: {
    name: "(−y dx + x dy)/(x² + y²)",
    PQ: (x, y) => {
      const r2 = x * x + y * y || 1e-9;
      return [-y / r2, x / r2];
    },
    base: [1, 0],
    region: "the plane minus the ray of non-positive x on the x-axis, star-convex about (1, 0)",
    potential: (x, y) => Math.atan2(y, x),
    potentialName: "the polar angle θ, taken in (−π, π)",
  },
  rotation: { name: "−y dx + x dy", PQ: (x, y) => [-y, x], base: [0, 0], region: "the whole plane, star-convex about the origin" },
};

/** Integral of ω along the segment from p to x, by Simpson's rule: the function Iω of the Poincaré lemma for 1-forms. */
function rayIntegral(PQ: V2, p: [number, number], x: [number, number]): number {
  const n = 200;
  const dx = x[0] - p[0];
  const dy = x[1] - p[1];
  let sum = 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const [P, Q] = PQ(p[0] + t * dx, p[1] + t * dy);
    const w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
    sum += w * (P * dx + Q * dy);
  }
  return (sum / (3 * n));
}

/** Munkres 39.3 and Spivak 4-11: on a region star-convex about p, a closed 1-form ω has the potential f(x) = ∫ ω along the segment from p to x. For the closed forms the readout compares f with a known potential and checks that the partial derivatives of f are the coefficients of ω; for the rotation form, which is not closed, f is identically 0 and the check fails. */
export function RayPotential() {
  const [key, setKey] = useState<Key>("angle");
  const [x10, setX10] = useState(-8);
  const [y10, setY10] = useState(6);
  const F = FORMS[key];
  const x: [number, number] = [x10 / 10, y10 / 10];
  const p = F.base;
  const onSlit = key === "angle" && y10 === 0 && x10 <= 0;
  const f = (a: number, b: number) => rayIntegral(F.PQ, p, [a, b]);
  const h = 1e-4;
  const fx = onSlit ? 0 : f(x[0], x[1]);
  const fxx = onSlit ? 0 : (f(x[0] + h, x[1]) - f(x[0] - h, x[1])) / (2 * h);
  const fxy = onSlit ? 0 : (f(x[0], x[1] + h) - f(x[0], x[1] - h)) / (2 * h);
  const [P, Q] = F.PQ(x[0], x[1]);
  const ok = Math.abs(fxx - P) < 1e-3 && Math.abs(fxy - Q) < 1e-3;
  const box: [number, number, number, number] = [-2, 2, -2, 2];
  return (
    <Viz label="A potential built by integrating along rays">
      <Controls>
        <Choice<Key> label="Form ω" value={key} onChange={setKey} options={(Object.keys(FORMS) as Key[]).map((k) => ({ value: k, label: FORMS[k].name }))} />
        <Stepper label="x₁ of the point x" value={x10} min={-18} max={18} step={1} onChange={setX10} format={(t) => fmt(t / 10, 1)} />
        <Stepper label="x₂ of the point x" value={y10} min={-18} max={18} step={1} onChange={setY10} format={(t) => fmt(t / 10, 1)} />
      </Controls>
      <Plot xmin={-2} xmax={2} ymin={-2} ymax={2} width={420} height={420} label={`The coefficient field of ω = ${F.name} drawn faintly, on ${F.region}. The segment runs from the centre p = (${fmt(p[0], 1)}, ${fmt(p[1], 1)}) to x = (${fmt(x[0], 1)}, ${fmt(x[1], 1)}).`}>
        {(s) => (
          <>
            <FieldArrows s={s} F={F.PQ} box={box} n={13} opacity={0.3} />
            {key === "angle" ? <line x1={s.x(-2)} y1={s.y(0)} x2={s.x(0)} y2={s.y(0)} stroke="var(--error)" strokeWidth={4} /> : null}
            <line x1={s.x(p[0])} y1={s.y(p[1])} x2={s.x(x[0])} y2={s.y(x[1])} stroke="var(--link)" strokeWidth={2.5} />
            <circle cx={s.x(p[0])} cy={s.y(p[1])} r={5} fill="var(--success)" />
            <circle cx={s.x(x[0])} cy={s.y(x[1])} r={5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {onSlit
          ? "This point lies on the removed ray, outside the region, so the form has no potential to report there. Move x off the red ray."
          : `f(x) = ∫ ω along the segment from p to x = ${fmt(fx, 4)}. ${F.potential ? `A known potential, ${F.potentialName}, gives ${fmt(F.potential(x[0], x[1]) - F.potential(p[0], p[1]), 4)} at x minus its value at p. ` : "Along every ray from the origin this form is 0, since ω(tx)(x) = −t x₂x₁ + t x₁x₂ = 0, so f is identically 0. "}Check: ∂f/∂x₁ = ${fmt(fxx, 4)} and ∂f/∂x₂ = ${fmt(fxy, 4)}, against the coefficients P = ${fmt(P, 4)} and Q = ${fmt(Q, 4)} of ω. ${ok ? "They agree, so df = ω." : "They disagree: ω is not closed, and no potential exists."}`}
      </Readout>
    </Viz>
  );
}
