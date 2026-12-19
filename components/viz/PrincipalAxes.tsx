"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { formSum, levelPaths, sym2 } from "./conic";

/** Lay 7.2 (principal axes theorem, geometric view), Strang 6.2 (ellipses xᵀAx = 1): the level curves xᵀAx = 1 and xᵀAx = −1 of a 2 × 2 symmetric A, with its principal axes and half-axes 1/√|λ|. */
export function PrincipalAxes() {
  const [a, setA] = useState(5);
  const [b, setB] = useState(4);
  const [c, setC] = useState(5);
  const { l1, l2, q } = sym2(a, b, c);
  const R = 2;
  const tol = 1e-9;
  const q2: [number, number] = [-q[1], q[0]];
  const half = (l: number) =>
    Math.abs(l) > tol ? 1 / Math.sqrt(Math.abs(l)) : Infinity;
  const shape =
    l2 > tol
      ? "an ellipse"
      : l1 < -tol
        ? "empty, and xᵀAx = −1 is an ellipse"
        : l1 > tol && l2 < -tol
          ? "a hyperbola, and xᵀAx = −1 is the conjugate hyperbola (dashed)"
          : l1 > tol
            ? "a pair of parallel lines"
            : "empty, and xᵀAx = −1 is a pair of parallel lines";
  const axisText = (l: number, v: [number, number]) =>
    `λ = ${fmt(l)} along (${fmt(v[0])}, ${fmt(v[1])})` +
    (Math.abs(l) > tol
      ? `, half-axis 1/√${fmt(Math.abs(l))} = ${fmt(half(l))}`
      : ", no crossing");

  return (
    <Viz label="Principal axes of xᵀAx = 1">
      <Controls>
        {(
          [
            ["a", a, setA],
            ["b", b, setB],
            ["c", c, setC],
          ] as const
        ).map(([name, v, set]) => (
          <Stepper
            key={name}
            label={name}
            value={v}
            min={-6}
            max={6}
            step={0.5}
            onChange={set}
            format={(x) => fmt(x)}
          />
        ))}
      </Controls>
      <p className="mono-line">
        A = [{fmt(a)}, {fmt(b)}; {fmt(b)}, {fmt(c)}]: in principal coordinates
        xᵀAx ={" "}
        {formSum(
          [
            [l1, "y₁²"],
            [l2, "y₂²"],
          ],
          fmt,
        )}
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={340}
          height={340}
          label="level curves xᵀAx = 1 (solid) and xᵀAx = −1 (dashed), with the principal axes"
        >
          {(s) => (
            <>
              {[q, q2].map((d, i) => (
                <line
                  key={i}
                  x1={s.x(-R * 2 * d[0])}
                  y1={s.y(-R * 2 * d[1])}
                  x2={s.x(R * 2 * d[0])}
                  y2={s.y(R * 2 * d[1])}
                  stroke="currentColor"
                  strokeWidth={1}
                  strokeDasharray="5 3"
                  opacity={0.6}
                />
              ))}
              {levelPaths(l1, l2, 1, q, s, R).map((d, i) => (
                <path
                  key={`p${i}`}
                  d={d}
                  fill="none"
                  stroke="var(--link)"
                  strokeWidth={2.5}
                />
              ))}
              {levelPaths(l1, l2, -1, q, s, R).map((d, i) => (
                <path
                  key={`m${i}`}
                  d={d}
                  fill="none"
                  stroke="var(--error)"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              ))}
              {(
                [
                  [l1, q],
                  [l2, q2],
                ] as const
              ).map(([l, d], i) =>
                Math.abs(l) > tol && half(l) < 3 * R ? (
                  <line
                    key={`h${i}`}
                    x1={s.x(0)}
                    y1={s.y(0)}
                    x2={s.x(half(l) * d[0])}
                    y2={s.y(half(l) * d[1])}
                    stroke="var(--success)"
                    strokeWidth={3.5}
                  />
                ) : null,
              )}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        {axisText(l1, q)}; {axisText(l2, q2)}. The curve xᵀAx = 1 is {shape}.
        The green segments are the half-axes, measured from the centre along the
        principal axes: a large eigenvalue means a short axis.
      </Readout>
    </Viz>
  );
}
