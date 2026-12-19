"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { formSum, levelPaths, sym2 } from "./conic";

type Mat = "i" | "a";
const MATS: Record<Mat, [number, number, number]> = {
  i: [1, 0, 1],
  a: [2, -1, 2],
};

/** Strang 6.4 (minimizing with constraints, Lagrange multipliers, example 2 and figure 6.5): the lowest level curve of ½xᵀAx that touches the line cᵀx = d touches it where Ax + yc = 0. */
export function ConstraintLine() {
  const [m, setM] = useState<Mat>("i");
  const [c1, setC1] = useState(2);
  const [c2, setC2] = useState(-1);
  const [d, setD] = useState(5);
  const [a, b, c] = MATS[m];
  const det = a * c - b * b;
  const w1 = c1 === 0 && c2 === 0 ? 0 : (c * c1 - b * c2) / det;
  const w2 = c1 === 0 && c2 === 0 ? 0 : (a * c2 - b * c1) / det;
  const cAc = c1 * w1 + c2 * w2;
  const ok = cAc > 1e-12;
  const y = ok ? -d / cAc : 0;
  const x1 = -y * w1;
  const x2 = -y * w2;
  const P = 0.5 * (a * x1 * x1 + 2 * b * x1 * x2 + c * x2 * x2);
  const g1 = a * x1 + b * x2;
  const g2 = b * x1 + c * x2;
  const { l1, l2, q } = sym2(a, b, c);
  const nc = Math.hypot(c1, c2);
  const t: [number, number] = ok ? [-c2 / nc, c1 / nc] : [1, 0];
  const p0: [number, number] = ok
    ? [(d * c1) / (nc * nc), (d * c2) / (nc * nc)]
    : [0, 0];

  return (
    <Viz label="The lowest point of the energy on a line">
      <Controls>
        <Choice
          label="matrix"
          options={[
            { value: "i", label: "A = I" },
            { value: "a", label: "A = [2 −1; −1 2]" },
          ]}
          value={m}
          onChange={(v) => setM(v as Mat)}
        />
      </Controls>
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
        <Stepper
          label="d"
          value={d}
          min={-6}
          max={6}
          step={1}
          onChange={setD}
        />
      </Controls>
      <Plot
        xmin={-4}
        xmax={4}
        ymin={-4}
        ymax={4}
        width={380}
        height={380}
        label="the constraint line, level curves of ½xᵀAx, the constrained minimum, and the vectors Ax and c there"
      >
        {(s) => (
          <>
            {[0.5, 2, 4.5].map((k) =>
              levelPaths(l1, l2, 2 * k, q, s, 8).map((p, i) => (
                <path
                  key={`${k}-${i}`}
                  d={p}
                  fill="none"
                  stroke="currentColor"
                  opacity={0.2}
                />
              )),
            )}
            {ok && (
              <>
                <line
                  x1={s.x(p0[0] - 12 * t[0])}
                  y1={s.y(p0[1] - 12 * t[1])}
                  x2={s.x(p0[0] + 12 * t[0])}
                  y2={s.y(p0[1] + 12 * t[1])}
                  stroke="currentColor"
                  strokeWidth={2}
                />
                {P > 1e-9 &&
                  levelPaths(l1, l2, 2 * P, q, s, 8).map((p, i) => (
                    <path
                      key={`p${i}`}
                      d={p}
                      fill="none"
                      stroke="var(--link)"
                      strokeWidth={2}
                    />
                  ))}
                <Arrow
                  s={s}
                  x0={x1}
                  y0={x2}
                  x1={x1 + 0.5 * g1}
                  y1={x2 + 0.5 * g2}
                  color="var(--error)"
                />
                <Arrow
                  s={s}
                  x0={x1}
                  y0={x2}
                  x1={x1 + (0.8 * c1) / nc}
                  y1={x2 + (0.8 * c2) / nc}
                  color="var(--success)"
                  dash="5 3"
                />
                <circle cx={s.x(x1)} cy={s.y(x2)} r={5} fill="var(--error)" />
              </>
            )}
            <circle cx={s.x(0)} cy={s.y(0)} r={4} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>
        {ok ? (
          <>
            On the line{" "}
            {formSum(
              [
                [c1, "x₁"],
                [c2, "x₂"],
              ],
              (v) => fmt(v, 0),
            )}{" "}
            = {fmt(d, 0)}, the lowest value of P = ½xᵀAx is {fmt(P, 3)}, at x =
            ({fmt(x1, 3)}, {fmt(x2, 3)}). The blue level curve through that
            point just touches the line. The multiplier is y = −d/(cᵀA⁻¹c) ={" "}
            {fmt(y, 3)}, and Ax + yc = 0: the gradient Ax (red) is a multiple of
            the normal c (dashed green). The unconstrained minimum is 0 at the
            origin, and the constrained one exceeds it by −½yd ={" "}
            {fmt(-0.5 * y * d, 3)}.
          </>
        ) : (
          <>With c = 0 there is no line: choose a nonzero c.</>
        )}
      </Readout>
    </Viz>
  );
}
