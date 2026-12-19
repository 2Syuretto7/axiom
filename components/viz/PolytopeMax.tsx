"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import type { P2 } from "./hull";
import { formSum } from "./conic";

/** The polytope Ax ≤ b, x ≥ 0 of Lay's practice problem in section 8.5, listed anticlockwise. */
const P: P2[] = [
  [0, 0],
  [6, 0],
  [5, 2],
  [3, 3],
  [0, 4],
];

/** Lay 8.5 (supporting hyperplanes, theorem 16): a linear functional on a polytope is largest at a vertex, or along a whole edge when the level line lies along one. */
export function PolytopeMax() {
  const [c1, setC1] = useState(1);
  const [c2, setC2] = useState(1);
  const f = (v: P2) => c1 * v[0] + c2 * v[1];
  const vals = P.map(f);
  const m = Math.max(...vals);
  const best = P.map((v, i) => i).filter((i) => vals[i] === m);
  const zero = c1 === 0 && c2 === 0;
  // the level line c1 x + c2 y = m, drawn through a maximising vertex along the direction (−c2, c1)
  const v0 = P[best[0]];
  const along = (t: number): P2 => [v0[0] - c2 * t, v0[1] + c1 * t];
  const name = (v: P2) => `(${v[0]}, ${v[1]})`;

  return (
    <Viz label="Maximising a linear functional over a polytope">
      <Controls>
        <Stepper
          label="c₁"
          value={c1}
          min={-3}
          max={3}
          step={1}
          onChange={setC1}
        />
        <Stepper
          label="c₂"
          value={c2}
          min={-3}
          max={3}
          step={1}
          onChange={setC2}
        />
      </Controls>
      <Plot
        xmin={-1}
        xmax={8}
        ymin={-1}
        ymax={6}
        width={420}
        height={330}
        label="a pentagon, the level line of f at its maximum, and the vertices where the maximum is reached"
      >
        {(s) => (
          <>
            <polygon
              points={P.map((v) => `${s.x(v[0])},${s.y(v[1])}`).join(" ")}
              fill="var(--link)"
              fillOpacity={0.12}
              stroke="var(--link)"
              strokeWidth={2}
            />
            {!zero && (
              <line
                x1={s.x(along(-40)[0])}
                y1={s.y(along(-40)[1])}
                x2={s.x(along(40)[0])}
                y2={s.y(along(40)[1])}
                stroke="var(--error)"
                strokeWidth={2}
              />
            )}
            {!zero && best.length === 2 && (
              <line
                x1={s.x(P[best[0]][0])}
                y1={s.y(P[best[0]][1])}
                x2={s.x(P[best[1]][0])}
                y2={s.y(P[best[1]][1])}
                stroke="var(--success)"
                strokeWidth={6}
              />
            )}
            {P.map((v, i) => (
              <circle
                key={i}
                cx={s.x(v[0])}
                cy={s.y(v[1])}
                r={best.includes(i) && !zero ? 6 : 4}
                fill={
                  best.includes(i) && !zero ? "var(--success)" : "currentColor"
                }
              />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {zero ? (
          <>
            With c = 0 the functional is zero everywhere: every point is a
            maximum, and there is no supporting line.
          </>
        ) : (
          <>
            f(x) ={" "}
            {formSum(
              [
                [c1, "x₁"],
                [c2, "x₂"],
              ],
              (v) => fmt(v, 0),
            )}
            . At the vertices f takes the values{" "}
            {P.map((v, i) => `${vals[i]} at ${name(v)}`).join(", ")}. The
            largest is {fmt(m, 0)}, and the red line [f : {fmt(m, 0)}] supports
            the pentagon there.{" "}
            {best.length === 1
              ? `It touches only the vertex ${name(P[best[0]])}: the maximum is attained at that one corner.`
              : `It lies along the whole edge from ${name(P[best[0]])} to ${name(P[best[1]])}: every point of that edge is a maximum, and so are its two end corners.`}
          </>
        )}
      </Readout>
    </Viz>
  );
}
