"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import type { P2 } from "./hull";

const bez = (p: P2[], t: number): P2 => {
  const w = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t ** 2 * (1 - t), t ** 3];
  return [
    w.reduce((s, c, i) => s + c * p[i][0], 0),
    w.reduce((s, c, i) => s + c * p[i][1], 0),
  ];
};

const P0: P2 = [0.5, 0.5];
const P1: P2 = [1, 3];
const P2_: P2 = [3, 5];
const P3: P2 = [5, 5];
const P6: P2 = [10, 1];

/** Lay 8.6 (joining Bézier curves, G0, G1, C1 and C2 continuity): two cubic segments share p₃, and the placement of p₄ and p₅ decides how smoothly they join. */
export function BezierJoin() {
  const [x4, setX4] = useState(7);
  const [y4, setY4] = useState(5);
  const [x5, setX5] = useState(8);
  const [y5, setY5] = useState(5);
  const p4: P2 = [x4, y4];
  const p5: P2 = [x5, y5];
  const A = [P0, P1, P2_, P3];
  const B = [P3, p4, p5, P6];
  const xd: P2 = [3 * (P3[0] - P2_[0]), 3 * (P3[1] - P2_[1])];
  const yd: P2 = [3 * (p4[0] - P3[0]), 3 * (p4[1] - P3[1])];
  const crossv = xd[0] * yd[1] - xd[1] * yd[0];
  const dotv = xd[0] * yd[0] + xd[1] * yd[1];
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  const g1 = near(crossv, 0) && dotv > 0;
  const c1 = near(xd[0], yd[0]) && near(xd[1], yd[1]);
  // x''(1) = 6(p1 − 2p2 + p3), y''(0) = 6(p3 − 2p4 + p5)
  const xdd: P2 = [
    6 * (P1[0] - 2 * P2_[0] + P3[0]),
    6 * (P1[1] - 2 * P2_[1] + P3[1]),
  ];
  const ydd: P2 = [
    6 * (P3[0] - 2 * p4[0] + p5[0]),
    6 * (P3[1] - 2 * p4[1] + p5[1]),
  ];
  const c2 = c1 && near(xdd[0], ydd[0]) && near(xdd[1], ydd[1]);
  // where p5 must go for C2, given C1: p5 = p1 − 4p2 + 4p3
  const need: P2 = [
    P1[0] - 4 * P2_[0] + 4 * P3[0],
    P1[1] - 4 * P2_[1] + 4 * P3[1],
  ];
  const pt = (q: P2) => `(${fmt(q[0], 1)}, ${fmt(q[1], 1)})`;
  const path = (p: P2[]) =>
    Array.from({ length: 81 }, (_, k) => bez(p, k / 80));

  return (
    <Viz label="Joining two Bézier curves smoothly">
      <Controls>
        <Stepper
          label="p₄ x"
          value={x4}
          min={4}
          max={10}
          step={0.5}
          onChange={setX4}
          format={(v) => fmt(v, 1)}
        />
        <Stepper
          label="p₄ y"
          value={y4}
          min={0}
          max={8}
          step={0.5}
          onChange={setY4}
          format={(v) => fmt(v, 1)}
        />
        <Stepper
          label="p₅ x"
          value={x5}
          min={4}
          max={10}
          step={0.5}
          onChange={setX5}
          format={(v) => fmt(v, 1)}
        />
        <Stepper
          label="p₅ y"
          value={y5}
          min={0}
          max={8}
          step={0.5}
          onChange={setY5}
          format={(v) => fmt(v, 1)}
        />
      </Controls>
      <Plot
        xmin={-0.5}
        xmax={10.5}
        ymin={-0.5}
        ymax={8}
        width={420}
        height={300}
        label="two cubic Bézier curves joined at p3, with their control polygons"
      >
        {(s) => {
          const P = (q: P2[]) =>
            q.map((v) => `${s.x(v[0])},${s.y(v[1])}`).join(" ");
          return (
            <>
              <polyline
                points={P(A)}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.45}
                strokeDasharray="4 3"
              />
              <polyline
                points={P(B)}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.45}
                strokeDasharray="4 3"
              />
              <polyline
                points={P(path(A))}
                fill="none"
                stroke="var(--link)"
                strokeWidth={2.5}
              />
              <polyline
                points={P(path(B))}
                fill="none"
                stroke="var(--success)"
                strokeWidth={2.5}
              />
              {[...A, ...B.slice(1)].map((q, k) => (
                <g key={k}>
                  <circle
                    cx={s.x(q[0])}
                    cy={s.y(q[1])}
                    r={4}
                    fill={k === 4 || k === 5 ? "var(--error)" : "currentColor"}
                  />
                  <text
                    x={s.x(q[0]) + 6}
                    y={s.y(q[1]) - 6}
                    fontSize={12}
                    fill="currentColor"
                  >
                    p{"₀₁₂₃₄₅₆"[k]}
                  </text>
                </g>
              ))}
            </>
          );
        }}
      </Plot>
      <Readout>
        The curves meet at p₃, so the join has G⁰ continuity. Tangent vectors
        there: x′(1) = 3(p₃ − p₂) = {pt(xd)} and y′(0) = 3(p₄ − p₃) = {pt(yd)}.{" "}
        {c1
          ? "They are equal: C¹ continuity, and so G¹ as well. "
          : g1
            ? "They point the same way but differ in length: G¹ continuity, not C¹. "
            : "They point in different directions: a corner, with neither G¹ nor C¹. "}
        {c1 &&
          (c2
            ? `The second derivatives agree too, both ${pt(xdd)}: C² continuity.`
            : `For C² the second derivatives must also agree, which needs p₅ = p₁ − 4p₂ + 4p₃ = ${pt(need)}.`)}
        {!c1 &&
          ` C¹ needs p₃ to be the midpoint of p₂p₄, that is p₄ = 2p₃ − p₂ = ${pt([2 * P3[0] - P2_[0], 2 * P3[1] - P2_[1]])}.`}
      </Readout>
    </Viz>
  );
}
