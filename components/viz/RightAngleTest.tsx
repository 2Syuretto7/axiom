"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { Arrow } from "./VectorSum";

const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));
const par = (n: number) => (n < 0 ? `(−${-n})` : String(n));

/** Strang 3.1, Lay 6.1: the triangle with sides x, y and x − y is right-angled exactly when xᵀy = 0. */
export function RightAngleTest() {
  const [x1, setX1] = useState(4);
  const [x2, setX2] = useState(2);
  const [y1, setY1] = useState(-1);
  const [y2, setY2] = useState(2);

  const dot = x1 * y1 + x2 * y2;
  const nx = x1 * x1 + x2 * x2;
  const ny = y1 * y1 + y2 * y2;
  const nd = (x1 - y1) ** 2 + (x2 - y2) ** 2;
  const verdict =
    dot === 0
      ? "a right angle"
      : dot > 0
        ? "an acute angle (less than 90°)"
        : "an obtuse angle (more than 90°)";
  const color =
    dot === 0 ? "var(--success)" : dot > 0 ? "var(--link)" : "var(--error)";
  const R = 6;

  // A small square or arc at the origin marks the angle between x and y.
  const len = (a: number, b: number) => Math.hypot(a, b) || 1;
  const ux = [x1 / len(x1, x2), x2 / len(x1, x2)];
  const uy = [y1 / len(y1, y2), y2 / len(y1, y2)];
  const k = 0.6;

  return (
    <Viz label="The right angle test xᵀy = 0">
      <Controls>
        <Stepper
          label="x₁"
          value={x1}
          min={-5}
          max={5}
          onChange={setX1}
          format={sgn}
        />
        <Stepper
          label="x₂"
          value={x2}
          min={-5}
          max={5}
          onChange={setX2}
          format={sgn}
        />
        <Stepper
          label="y₁"
          value={y1}
          min={-5}
          max={5}
          onChange={setY1}
          format={sgn}
        />
        <Stepper
          label="y₂"
          value={y2}
          min={-5}
          max={5}
          onChange={setY2}
          format={sgn}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={400}
          height={400}
          label="the triangle with sides x, y and x − y"
        >
          {(s) => (
            <>
              <polygon
                points={`${s.x(0)},${s.y(0)} ${s.x(x1)},${s.y(x2)} ${s.x(y1)},${s.y(y2)}`}
                fill={color}
                fillOpacity={0.08}
                stroke="none"
              />
              {dot === 0 && nx > 0 && ny > 0 ? (
                <polyline
                  points={`${s.x(k * ux[0])},${s.y(k * ux[1])} ${s.x(k * (ux[0] + uy[0]))},${s.y(k * (ux[1] + uy[1]))} ${s.x(k * uy[0])},${s.y(k * uy[1])}`}
                  fill="none"
                  stroke="var(--success)"
                  strokeWidth={2}
                />
              ) : null}
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={x1}
                y1={x2}
                color="var(--link)"
                width={3}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={y1}
                y1={y2}
                color="var(--success)"
                width={3}
              />
              <Arrow
                s={s}
                x0={y1}
                y0={y2}
                x1={x1}
                y1={x2}
                color="currentColor"
                dash="6 4"
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        blue x · green y · dashed: x − y, the third side
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        ‖x‖² + ‖y‖² = {nx} + {ny} = {nx + ny} · ‖x − y‖² = {nd} · xᵀy ={" "}
        {par(x1)}·{par(y1)} + {par(x2)}·{par(y2)} = {sgn(dot)}
      </p>
      <Readout>
        {nx === 0 || ny === 0
          ? "One of the vectors is zero. The zero vector is orthogonal to every vector: xᵀ0 = 0, and Pythagoras holds trivially."
          : `The two sides of Pythagoras differ by exactly 2xᵀy: ${nx + ny} − ${nd} = ${sgn(nx + ny - nd)} = 2 × ${sgn(dot)}. So the angle between x and y is ${verdict}. ${
              dot === 0
                ? "Pythagoras holds: the triangle is right-angled at the origin."
                : "Change the entries until xᵀy = 0 and the gap closes."
            }`}
      </Readout>
    </Viz>
  );
}
