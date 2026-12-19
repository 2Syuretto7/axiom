"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

const rad = (d: number) => (d * Math.PI) / 180;

/** Strang 6.2 (test V, A = RᵀR, Cholesky): two columns r₁, r₂ of R and their matrix of dot products A = RᵀR. Rotating both columns changes R but not A; at rotation 0, R is upper triangular, the Cholesky factor. */
export function GramCholesky() {
  const [l1, setL1] = useState(2);
  const [l2, setL2] = useState(1.5);
  const [theta, setTheta] = useState(60);
  const [phi, setPhi] = useState(0);
  const p1 = rad(phi);
  const p2 = rad(phi + theta);
  const r1: [number, number] = [l1 * Math.cos(p1), l1 * Math.sin(p1)];
  const r2: [number, number] = [l2 * Math.cos(p2), l2 * Math.sin(p2)];
  const a = l1 * l1;
  const b = l1 * l2 * Math.cos(rad(theta));
  const c = l2 * l2;
  const det = a * c - b * b;
  const area = Math.abs(r1[0] * r2[1] - r1[1] * r2[0]);
  const dependent = Math.abs(Math.sin(rad(theta))) < 1e-9;
  const triangular = Math.abs(r1[1]) < 1e-9;

  return (
    <Viz label="A = RᵀR: dot products of the columns of R">
      <Controls>
        <Stepper
          label="|r₁|"
          value={l1}
          min={0.5}
          max={3}
          step={0.25}
          onChange={setL1}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="|r₂|"
          value={l2}
          min={0.5}
          max={3}
          step={0.25}
          onChange={setL2}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="angle between"
          value={theta}
          min={0}
          max={180}
          step={15}
          onChange={setTheta}
          format={(v) => `${v}°`}
        />
        <Stepper
          label="rotate both"
          value={phi}
          min={-180}
          max={180}
          step={15}
          onChange={setPhi}
          format={(v) => `${v}°`}
        />
      </Controls>
      <p className="mono-line">
        R = [{fmt(r1[0])}, {fmt(r2[0])}; {fmt(r1[1])}, {fmt(r2[1])}]
        {triangular ? "  (upper triangular)" : ""}
      </p>
      <p className="mono-line">
        A = RᵀR = [{fmt(a)}, {fmt(b)}; {fmt(b)}, {fmt(c)}], det A = {fmt(det)}
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-4}
          xmax={4}
          ymin={-4}
          ymax={4}
          width={320}
          height={320}
          label="the columns r1 and r2 of R and the parallelogram they span"
        >
          {(s) => (
            <>
              <polygon
                points={[[0, 0], r1, [r1[0] + r2[0], r1[1] + r2[1]], r2]
                  .map(([x, y]) => `${s.x(x)},${s.y(y)}`)
                  .join(" ")}
                fill="var(--success)"
                fillOpacity={0.15}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={r1[0]}
                y1={r1[1]}
                color="var(--link)"
                width={2.5}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={r2[0]}
                y1={r2[1]}
                color="var(--error)"
                width={2.5}
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        The entries of A are the dot products r₁·r₁ = {fmt(a)}, r₁·r₂ = {fmt(b)}{" "}
        and r₂·r₂ = {fmt(c)}, and xᵀAx = |Rx|² = |x₁r₁ + x₂r₂|². The shaded area
        is {fmt(area)}, and its square is det A. Rotating both arrows changes R
        and leaves A alone, so many R give the same A; at rotation 0 the first
        column lies along the axis and R is the Cholesky factor.{" "}
        {dependent
          ? "Now the columns are dependent: some x ≠ 0 has Rx = 0, so xᵀAx = 0 and A is only semidefinite."
          : "The columns are independent, so Rx ≠ 0 for x ≠ 0 and A is positive definite."}
      </Readout>
    </Viz>
  );
}
