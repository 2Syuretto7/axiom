"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

/** Strang 6.3 (least squares and the pseudoinverse x⁺ = A⁺b, the shortest least-squares solution), Treil 6.4 (Moore–Penrose inverse): for the rank one A = [1 2; 2 4], project b onto the column space, then pick the solution in the row space. */
export function PseudoInverse() {
  const [b1, setB1] = useState(3);
  const [b2, setB2] = useState(1);
  const [t, setT] = useState(1);
  // Column space and row space are both spanned by w = (1, 2)/√5; nullspace by n = (2, −1)/√5. A = 5 w wᵀ.
  const w: [number, number] = [1 / Math.sqrt(5), 2 / Math.sqrt(5)];
  const n: [number, number] = [2 / Math.sqrt(5), -1 / Math.sqrt(5)];
  const c = b1 * w[0] + b2 * w[1];
  const p: [number, number] = [c * w[0], c * w[1]];
  // Ax = p means 5 (w·x) w = c w, so w·x = c / 5. The shortest such x is (c / 5) w.
  const xp: [number, number] = [(c / 5) * w[0], (c / 5) * w[1]];
  const x: [number, number] = [xp[0] + t * n[0], xp[1] + t * n[1]];
  const err = Math.hypot(b1 - p[0], b2 - p[1]);
  const R = 4;
  const Rx = 1.5;

  return (
    <Viz label="The pseudoinverse: project, then choose the shortest">
      <Controls>
        <Stepper
          label="b₁"
          value={b1}
          min={-4}
          max={4}
          step={0.5}
          onChange={setB1}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="b₂"
          value={b2}
          min={-4}
          max={4}
          step={0.5}
          onChange={setB2}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="nullspace part t"
          value={t}
          min={-1.5}
          max={1.5}
          step={0.25}
          onChange={setT}
          format={(v) => fmt(v)}
        />
      </Controls>
      <p className="mono-line">
        A = [1, 2; 2, 4], b = ({fmt(b1)}, {fmt(b2)}): p = ({fmt(p[0])},{" "}
        {fmt(p[1])}), x⁺ = A⁺b = ({fmt(xp[0])}, {fmt(xp[1])})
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
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={260}
          height={260}
          label="output space: b, the column space line, and the projection p"
        >
          {(s) => (
            <>
              <line
                x1={s.x(-2 * R * w[0])}
                y1={s.y(-2 * R * w[1])}
                x2={s.x(2 * R * w[0])}
                y2={s.y(2 * R * w[1])}
                stroke="var(--success)"
                strokeWidth={2}
              />
              <line
                x1={s.x(b1)}
                y1={s.y(b2)}
                x2={s.x(p[0])}
                y2={s.y(p[1])}
                stroke="currentColor"
                strokeDasharray="4 3"
              />
              <Arrow s={s} x0={0} y0={0} x1={b1} y1={b2} color="currentColor" />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={p[0]}
                y1={p[1]}
                color="var(--link)"
              />
            </>
          )}
        </Plot>
        <Plot
          xmin={-Rx}
          xmax={Rx}
          ymin={-Rx}
          ymax={Rx}
          width={260}
          height={260}
          label="input space: the line of least-squares solutions, the row space line, x⁺ and another solution"
        >
          {(s) => (
            <>
              <line
                x1={s.x(-2 * R * w[0])}
                y1={s.y(-2 * R * w[1])}
                x2={s.x(2 * R * w[0])}
                y2={s.y(2 * R * w[1])}
                stroke="var(--success)"
                strokeWidth={2}
              />
              <line
                x1={s.x(xp[0] - 2 * R * n[0])}
                y1={s.y(xp[1] - 2 * R * n[1])}
                x2={s.x(xp[0] + 2 * R * n[0])}
                y2={s.y(xp[1] + 2 * R * n[1])}
                stroke="var(--link)"
                strokeDasharray="6 4"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={x[0]}
                y1={x[1]}
                color="var(--error)"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={xp[0]}
                y1={xp[1]}
                color="var(--link)"
                width={3}
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Left: Ax = b has no solution unless b is on the green column space line,
        so we solve Ax = p, the projection, leaving an error of length{" "}
        {fmt(err)}. Right: the dashed line is every solution of Ax = p, all
        equally good for least squares. The red one, x⁺ + t·n, has length{" "}
        {fmt(Math.hypot(x[0], x[1]))}; the blue x⁺ on the green row space line
        has length {fmt(Math.hypot(xp[0], xp[1]))}, the shortest, because the
        nullspace part is perpendicular to it and only adds length.
      </Readout>
    </Viz>
  );
}
