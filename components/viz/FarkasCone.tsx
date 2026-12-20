"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import type { P2 } from "./hull";

const A1: P2 = [2, 1];
const A2: P2 = [1, 3];

/** Strang 8.3 (the theory of inequalities, 8I): either Ax = b has a solution x ≥ 0, or some y has yA ≥ 0 and yb < 0, a hyperplane separating b from the cone of the columns. */
export function FarkasCone() {
  const [b1, setB1] = useState(3);
  const [b2, setB2] = useState(4);
  const det = A1[0] * A2[1] - A2[0] * A1[1];
  // x = A⁻¹b, with the columns of A being A1 and A2; the rows of A⁻¹ are the candidate y
  const inv: [P2, P2] = [
    [A2[1] / det, -A2[0] / det],
    [-A1[1] / det, A1[0] / det],
  ];
  const x: P2 = [
    inv[0][0] * b1 + inv[0][1] * b2,
    inv[1][0] * b1 + inv[1][1] * b2,
  ];
  const inside = x[0] >= -1e-12 && x[1] >= -1e-12;
  const i = x[0] < x[1] ? 0 : 1;
  const y = inv[i];
  const yb = y[0] * b1 + y[1] * b2;
  const R = 6;
  const sc = (v: P2, k: number): P2 => [v[0] * k, v[1] * k];

  return (
    <Viz label="Inside the cone, or separated from it">
      <Controls>
        <Stepper
          label="b₁"
          value={b1}
          min={-4}
          max={5}
          step={0.5}
          onChange={setB1}
          format={(v) => fmt(v, 1)}
        />
        <Stepper
          label="b₂"
          value={b2}
          min={-4}
          max={5}
          step={0.5}
          onChange={setB2}
          format={(v) => fmt(v, 1)}
        />
      </Controls>
      <Plot
        xmin={-5}
        xmax={6}
        ymin={-5}
        ymax={6}
        width={380}
        height={380}
        label="the cone of nonnegative combinations of two columns, the vector b, and when b is outside, a separating line"
      >
        {(s) => (
          <>
            <polygon
              points={[[0, 0], sc(A1, 10), sc(A2, 10)]
                .map((p) => `${s.x(p[0])},${s.y(p[1])}`)
                .join(" ")}
              fill="var(--link)"
              fillOpacity={0.15}
            />
            <Arrow
              s={s}
              x0={0}
              y0={0}
              x1={A1[0]}
              y1={A1[1]}
              color="var(--link)"
            />
            <Arrow
              s={s}
              x0={0}
              y0={0}
              x1={A2[0]}
              y1={A2[1]}
              color="var(--link)"
            />
            <Arrow
              s={s}
              x0={0}
              y0={0}
              x1={b1}
              y1={b2}
              color={inside ? "var(--success)" : "var(--error)"}
              width={2.5}
            />
            {!inside && (
              <>
                <line
                  x1={s.x(-y[1] * R * 3)}
                  y1={s.y(y[0] * R * 3)}
                  x2={s.x(y[1] * R * 3)}
                  y2={s.y(-y[0] * R * 3)}
                  stroke="currentColor"
                  strokeDasharray="5 4"
                />
                <Arrow
                  s={s}
                  x0={0}
                  y0={0}
                  x1={y[0] * 3}
                  y1={y[1] * 3}
                  color="currentColor"
                  dash="4 3"
                />
              </>
            )}
          </>
        )}
      </Plot>
      <Readout>
        The columns of A are (2, 1) and (1, 3), and their nonnegative
        combinations fill the shaded cone. Solving Ax = b gives x = (
        {fmt(x[0], 3)}, {fmt(x[1], 3)}).{" "}
        {inside ? (
          <>
            Both components are nonnegative, so b is in the cone: Ax = b has a
            solution x ≥ 0.
          </>
        ) : (
          <>
            A component is negative, so b is outside the cone. The alternative
            holds with y = ({fmt(y[0], 3)}, {fmt(y[1], 3)}), row {i + 1} of A⁻¹:
            yA = ({i === 0 ? "1, 0" : "0, 1"}) ≥ 0 but yb = {fmt(yb, 3)} &lt; 0.
            The dashed line perpendicular to y has the whole cone on one side
            and b on the other.
          </>
        )}
      </Readout>
    </Viz>
  );
}
