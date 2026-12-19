"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

/** Strang 5.5 (A = λ1 q1q1ᵀ + λ2 q2q2ᵀ), Lay 7.1 (spectral decomposition): a symmetric matrix splits x into its pieces along two perpendicular eigenvector lines, stretches each piece by its eigenvalue and adds them back. */
export function SpectralDecomp() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [d, setD] = useState(0);
  const [th, setTh] = useState(120);
  const tr = a + d;
  const disc = Math.sqrt((a - d) * (a - d) + 4 * b * b);
  const l1 = (tr + disc) / 2;
  const l2 = (tr - disc) / 2;
  // Unit eigenvector for l1; q2 is perpendicular.
  let q1: [number, number] =
    Math.abs(b) > 1e-9 ? [b, l1 - a] : a >= d ? [1, 0] : [0, 1];
  const n = Math.hypot(q1[0], q1[1]);
  q1 = [q1[0] / n, q1[1] / n];
  const q2: [number, number] = [-q1[1], q1[0]];
  const t = (th * Math.PI) / 180;
  const x: [number, number] = [Math.cos(t), Math.sin(t)];
  const c1 = q1[0] * x[0] + q1[1] * x[1];
  const c2 = q2[0] * x[0] + q2[1] * x[1];
  const p1 = [c1 * q1[0], c1 * q1[1]];
  const p2 = [c2 * q2[0], c2 * q2[1]];
  const s1 = [l1 * p1[0], l1 * p1[1]];
  const Ax = [a * x[0] + b * x[1], b * x[0] + d * x[1]];
  const R = Math.max(2, Math.ceil(Math.max(Math.abs(l1), Math.abs(l2)) + 0.5));
  const P = (q: [number, number]) =>
    `[${fmt(q[0] * q[0], 2)}, ${fmt(q[0] * q[1], 2)}; ${fmt(q[1] * q[0], 2)}, ${fmt(q[1] * q[1], 2)}]`;

  return (
    <Viz label="A symmetric matrix acts along perpendicular axes">
      <Controls>
        <Stepper
          label="a"
          value={a}
          min={-3}
          max={3}
          step={0.5}
          onChange={setA}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="b"
          value={b}
          min={-3}
          max={3}
          step={0.5}
          onChange={setB}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="d"
          value={d}
          min={-3}
          max={3}
          step={0.5}
          onChange={setD}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="angle of x"
          value={th}
          min={0}
          max={345}
          step={15}
          onChange={setTh}
          format={(v) => `${fmt(v)}°`}
        />
      </Controls>
      <p className="mono-line">
        A = [{fmt(a)}, {fmt(b)}; {fmt(b)}, {fmt(d)}]
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={340}
          height={340}
          label="x, its pieces along the eigenvector lines, and Ax as the sum of the stretched pieces"
        >
          {(s) => (
            <>
              {[q1, q2].map((q, i) => (
                <line
                  key={i}
                  x1={s.x(-R * q[0])}
                  y1={s.y(-R * q[1])}
                  x2={s.x(R * q[0])}
                  y2={s.y(R * q[1])}
                  stroke="var(--success)"
                  strokeWidth={1.5}
                  opacity={0.7}
                />
              ))}
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={p1[0]}
                y1={p1[1]}
                color="currentColor"
                width={1.5}
                dash="4 3"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={p2[0]}
                y1={p2[1]}
                color="currentColor"
                width={1.5}
                dash="4 3"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={s1[0]}
                y1={s1[1]}
                color="var(--error)"
                width={2}
              />
              <Arrow
                s={s}
                x0={s1[0]}
                y0={s1[1]}
                x1={Ax[0]}
                y1={Ax[1]}
                color="var(--error)"
                width={2}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={x[0]}
                y1={x[1]}
                color="currentColor"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={Ax[0]}
                y1={Ax[1]}
                color="var(--link)"
                width={3}
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        λ1 = {fmt(l1)} on the line of q1 = ({fmt(q1[0])}, {fmt(q1[1])}), λ2 ={" "}
        {fmt(l2)} on the perpendicular line. So A = {fmt(l1)}·{P(q1)} +{" "}
        {fmt(l2)}·{P(q2)}. The dashed arrows are the projections of x (black)
        onto the two green lines. Each is stretched by its eigenvalue (red), and
        the red arrows add up to Ax = ({fmt(Ax[0])}, {fmt(Ax[1])}) in blue.
      </Readout>
    </Viz>
  );
}
