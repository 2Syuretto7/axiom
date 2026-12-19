"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const A = [
  [2, -1, 0],
  [-1, 2, -1],
  [0, -1, 2],
];
const LAM = [2 - Math.SQRT2, 2, 2 + Math.SQRT2];

/** Strang 6.4 (Rayleigh's principle 6I, problems 5 and 6): every trial vector gives an upper bound R(x) ≥ λ₁, and a good guess gives a good bound. */
export function RayleighTrial() {
  const [x, setX] = useState([1, 1, 1]);
  const set = (i: number) => (v: number) =>
    setX((old) => old.map((o, j) => (j === i ? v : o)));
  const xx = x[0] * x[0] + x[1] * x[1] + x[2] * x[2];
  let xAx = 0;
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) xAx += x[i] * A[i][j] * x[j];
  const R = xx > 0 ? xAx / xx : NaN;
  const gap = R - LAM[0];

  return (
    <Viz label="Upper bounds for the lowest eigenvalue from trial vectors">
      <p className="mono-line">A = [2 −1 0; −1 2 −1; 0 −1 2]</p>
      <Controls>
        {[0, 1, 2].map((i) => (
          <Stepper
            key={i}
            label={`x${"₁₂₃"[i]}`}
            value={x[i]}
            min={-3}
            max={3}
            step={1}
            onChange={set(i)}
          />
        ))}
      </Controls>
      <Plot
        xmin={0}
        xmax={4}
        ymin={-1}
        ymax={1}
        width={460}
        height={130}
        label="a number line from 0 to 4 with the three eigenvalues marked and the Rayleigh quotient of the trial vector"
      >
        {(s) => (
          <>
            {LAM.map((l, i) => (
              <g key={i}>
                <line
                  x1={s.x(l)}
                  y1={s.y(-0.6)}
                  x2={s.x(l)}
                  y2={s.y(0.6)}
                  stroke="var(--link)"
                  strokeWidth={2}
                />
                <text
                  x={s.x(l)}
                  y={s.y(0.7)}
                  textAnchor="middle"
                  fontSize={12}
                  fill="var(--link)"
                >
                  λ{"₁₂₃"[i]}
                </text>
              </g>
            ))}
            {Number.isFinite(R) && (
              <circle cx={s.x(R)} cy={s.y(0)} r={7} fill="var(--error)" />
            )}
          </>
        )}
      </Plot>
      <Readout>
        {Number.isFinite(R) ? (
          <>
            R(x) = xᵀAx / xᵀx = {fmt(xAx, 0)} / {fmt(xx, 0)} = {fmt(R, 4)}{" "}
            (red). The eigenvalues are 2 − √2 ≈ {fmt(LAM[0], 4)}, 2 and 2 + √2 ≈{" "}
            {fmt(LAM[2], 4)}. Every trial vector lands between λ₁ and λ₃, so
            R(x) is an upper bound for λ₁, too high by {fmt(gap, 4)}.{" "}
            {gap < 1e-9
              ? "This x is an eigenvector for λ₁: the bound is exact."
              : "A trial vector shaped like the lowest mode, small at the ends and large in the middle, gives a close bound."}
          </>
        ) : (
          <>The zero vector has no Rayleigh quotient: choose a nonzero x.</>
        )}
      </Readout>
    </Viz>
  );
}
