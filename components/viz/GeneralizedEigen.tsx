"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { levelPaths, sym2 } from "./conic";

/** Strang 6.2 (the generalized problem Ax = λMx for two masses on springs): A = [2 −1; −1 2], M = diag(m₁, m₂). The two eigenvectors are M-orthogonal, and they are conjugate directions for both ellipses xᵀAx = 1 and xᵀMx = 1. */
export function GeneralizedEigen() {
  const [m1, setM1] = useState(1);
  const [m2, setM2] = useState(2);
  const A = [
    [2, -1],
    [-1, 2],
  ];
  // det(A − λM) = m₁m₂λ² − 2(m₁ + m₂)λ + 3.
  const qa = m1 * m2;
  const qb = -2 * (m1 + m2);
  const disc = Math.sqrt(qb * qb - 12 * qa);
  const ls = [(-qb - disc) / (2 * qa), (-qb + disc) / (2 * qa)];
  // (A − λM)x = 0: first row (2 − λm₁)x₁ − x₂ = 0, so x = (1, 2 − λm₁), scaled to xᵀMx = 1.
  const vs = ls.map((l) => {
    const v: [number, number] = [1, 2 - l * m1];
    const n = Math.sqrt(m1 * v[0] * v[0] + m2 * v[1] * v[1]);
    return [v[0] / n, v[1] / n] as [number, number];
  });
  const mDot = m1 * vs[0][0] * vs[1][0] + m2 * vs[0][1] * vs[1][1];
  const eDot = vs[0][0] * vs[1][0] + vs[0][1] * vs[1][1];
  const ea = sym2(A[0][0], A[0][1], A[1][1]);
  const R = 1.6;
  const colours = ["var(--success)", "var(--link)"];

  return (
    <Viz label="Ax = λMx: two masses on three springs">
      <Controls>
        <Stepper
          label="m₁"
          value={m1}
          min={0.5}
          max={4}
          step={0.5}
          onChange={setM1}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="m₂"
          value={m2}
          min={0.5}
          max={4}
          step={0.5}
          onChange={setM2}
          format={(v) => fmt(v)}
        />
      </Controls>
      <p className="mono-line">
        A = [2, −1; −1, 2], M = [{fmt(m1)}, 0; 0, {fmt(m2)}]: λ₁ = {fmt(ls[0])},
        λ₂ = {fmt(ls[1])}
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={340}
          height={340}
          label="the ellipses xᵀAx = 1 (solid) and xᵀMx = 1 (dashed), with the two generalized eigenvectors"
        >
          {(s) => (
            <>
              {levelPaths(ea.l1, ea.l2, 1, ea.q, s, R).map((d, i) => (
                <path
                  key={`a${i}`}
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                />
              ))}
              {levelPaths(
                m1 >= m2 ? m1 : m2,
                m1 >= m2 ? m2 : m1,
                1,
                m1 >= m2 ? [1, 0] : [0, 1],
                s,
                R,
              ).map((d, i) => (
                <path
                  key={`m${i}`}
                  d={d}
                  fill="none"
                  stroke="var(--error)"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              ))}
              {vs.map((v, i) => (
                <line
                  key={i}
                  x1={s.x(-2 * R * v[0])}
                  y1={s.y(-2 * R * v[1])}
                  x2={s.x(2 * R * v[0])}
                  y2={s.y(2 * R * v[1])}
                  stroke={colours[i]}
                  strokeWidth={2.5}
                />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Green: the slow mode x₁ = ({fmt(vs[0][0])}, {fmt(vs[0][1])}), with both
        masses moving the same way. Blue: the fast mode x₂ = ({fmt(vs[1][0])},{" "}
        {fmt(vs[1][1])}), with the masses opposed. They are M-orthogonal, x₁ᵀMx₂
        = {fmt(mDot)}, but the ordinary dot product x₁ᵀx₂ = {fmt(eDot)} is{" "}
        {Math.abs(eDot) < 1e-9
          ? "also zero, because the masses are equal"
          : "not zero"}
        . Both eigenvalues are positive, like the eigenvalues 1 and 3 of A: that
        is the law of inertia at work.
      </Readout>
    </Viz>
  );
}
