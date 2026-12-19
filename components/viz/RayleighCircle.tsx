"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { sym2 } from "./conic";

/** Lay 7.3 (Theorem 6: the extreme values of xᵀAx on the unit circle are the extreme eigenvalues): the value of Q(θ) = xᵀAx for x = (cos θ, sin θ), with the vector x and Ax drawn on the circle. */
export function RayleighCircle() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(1);
  const [c, setC] = useState(1);
  const [deg, setDeg] = useState(30);
  const { l1, l2, q } = sym2(a, b, c);
  const Q = (t: number) => {
    const x = Math.cos(t);
    const y = Math.sin(t);
    return a * x * x + 2 * b * x * y + c * y * y;
  };
  const th = (deg * Math.PI) / 180;
  const x: [number, number] = [Math.cos(th), Math.sin(th)];
  const Ax: [number, number] = [a * x[0] + b * x[1], b * x[0] + c * x[1]];
  const val = Q(th);
  const cross = x[0] * Ax[1] - x[1] * Ax[0];
  const parallel = Math.abs(cross) < 1e-9;
  let t1 = (Math.atan2(q[1], q[0]) * 180) / Math.PI;
  t1 = ((t1 % 180) + 180) % 180;
  const t2 = (t1 + 90) % 180;
  const lo = Math.min(-1, Math.floor(l2) - 1);
  const hi = Math.max(1, Math.ceil(l1) + 1);
  const R = Math.max(
    1.5,
    Math.hypot(Ax[0], Ax[1]) + 0.3,
    Math.abs(l1) + 0.3,
    Math.abs(l2) + 0.3,
  );

  return (
    <Viz label="xᵀAx around the unit circle">
      <Controls>
        <Stepper
          label="a"
          value={a}
          min={-4}
          max={4}
          step={0.5}
          onChange={setA}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="b"
          value={b}
          min={-4}
          max={4}
          step={0.5}
          onChange={setB}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="c"
          value={c}
          min={-4}
          max={4}
          step={0.5}
          onChange={setC}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="angle θ"
          value={deg}
          min={0}
          max={180}
          step={5}
          onChange={setDeg}
          format={(v) => `${v}°`}
        />
      </Controls>
      <p className="mono-line">
        A = [{fmt(a)}, {fmt(b)}; {fmt(b)}, {fmt(c)}], x = ({fmt(x[0])},{" "}
        {fmt(x[1])}), xᵀAx = {fmt(val)}
      </p>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Plot
          xmin={0}
          xmax={Math.PI}
          ymin={lo}
          ymax={hi}
          width={340}
          height={260}
          label="xᵀAx against the angle θ in radians from 0 to π, with the two eigenvalues as horizontal lines"
        >
          {(s) => (
            <>
              {[l1, l2].map((l, i) => (
                <line
                  key={i}
                  x1={s.x(0)}
                  x2={s.x(Math.PI)}
                  y1={s.y(l)}
                  y2={s.y(l)}
                  stroke="var(--success)"
                  strokeDasharray="5 3"
                  strokeWidth={1.5}
                />
              ))}
              <path
                d={curve(Q, 0, Math.PI, s)}
                fill="none"
                stroke="var(--link)"
                strokeWidth={2.5}
              />
              <circle cx={s.x(th)} cy={s.y(val)} r={5} fill="var(--error)" />
            </>
          )}
        </Plot>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={260}
          height={260}
          label="the unit circle with the vector x in blue and Ax in red"
        >
          {(s) => (
            <>
              <circle
                cx={s.x(0)}
                cy={s.y(0)}
                r={s.x(1) - s.x(0)}
                fill="none"
                stroke="currentColor"
                opacity={0.4}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={Ax[0]}
                y1={Ax[1]}
                color="var(--error)"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={x[0]}
                y1={x[1]}
                color="var(--link)"
                width={3}
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        The left plot runs θ from 0 to π radians. The curve swings between the eigenvalues {fmt(l2)} and {fmt(l1)}{" "}
        (dashed), reaching the top at θ ≈ {fmt(t1, 1)}° and the bottom at θ ≈{" "}
        {fmt(t2, 1)}°, the directions of the eigenvectors.{" "}
        {parallel
          ? "Here Ax is parallel to x: x is an eigenvector and xᵀAx is an eigenvalue."
          : "Here Ax is not parallel to x, and xᵀAx is the length of the shadow of Ax on x."}{" "}
        The maximum and the minimum sit exactly where the curve is flat, and
        those are the eigenvector directions.
      </Readout>
    </Viz>
  );
}
