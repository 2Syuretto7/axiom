"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { levelPaths, sym2 } from "./conic";

type Mat = "a" | "b";
const MATS: Record<Mat, [number, number, number]> = {
  a: [2, -1, 2],
  b: [1, 0, 4],
};

/** Strang 6.4 (statement 6H, example 1): P(x) = ½xᵀAx − xᵀb is a bowl whose lowest point is x = A⁻¹b, and the downhill direction −∇P is the residual b − Ax. */
export function EnergyBowl() {
  const [m, setM] = useState<Mat>("a");
  const [b1, setB1] = useState(3);
  const [b2, setB2] = useState(0);
  const [x1, setX1] = useState(0);
  const [x2, setX2] = useState(0);
  const [a, bb, c] = MATS[m];
  const det = a * c - bb * bb;
  const s1 = (c * b1 - bb * b2) / det;
  const s2 = (a * b2 - bb * b1) / det;
  const P = (u: number, v: number) =>
    0.5 * (a * u * u + 2 * bb * u * v + c * v * v) - u * b1 - v * b2;
  const Pmin = P(s1, s2);
  const Px = P(x1, x2);
  const r1 = b1 - (a * x1 + bb * x2);
  const r2 = b2 - (bb * x1 + c * x2);
  const { l1, l2, q } = sym2(a, bb, c);
  const levels = [0.25, 1, 2.25, 4, 6.25, 9];

  return (
    <Viz label="The energy bowl and its lowest point">
      <Controls>
        <Choice
          label="matrix"
          options={[
            { value: "a", label: "A = [2 −1; −1 2]" },
            { value: "b", label: "A = [1 0; 0 4]" },
          ]}
          value={m}
          onChange={(v) => setM(v as Mat)}
        />
      </Controls>
      <Controls>
        <Stepper
          label="b₁"
          value={b1}
          min={-4}
          max={4}
          step={1}
          onChange={setB1}
        />
        <Stepper
          label="b₂"
          value={b2}
          min={-4}
          max={4}
          step={1}
          onChange={setB2}
        />
        <Stepper
          label="trial x₁"
          value={x1}
          min={-3}
          max={4}
          step={0.5}
          onChange={setX1}
          format={(v) => fmt(v, 1)}
        />
        <Stepper
          label="trial x₂"
          value={x2}
          min={-3}
          max={4}
          step={0.5}
          onChange={setX2}
          format={(v) => fmt(v, 1)}
        />
      </Controls>
      <Plot
        xmin={-3}
        xmax={4}
        ymin={-3}
        ymax={4}
        width={380}
        height={380}
        label="level curves of the energy P, its lowest point, a trial point and the downhill direction there"
      >
        {(s) => {
          const dx = s.x(s1) - s.x(0);
          const dy = s.y(s2) - s.y(0);
          return (
            <>
              <g transform={`translate(${dx.toFixed(2)} ${dy.toFixed(2)})`}>
                {levels.map((k) =>
                  levelPaths(l1, l2, 2 * k, q, s, 8).map((d, i) => (
                    <path
                      key={`${k}-${i}`}
                      d={d}
                      fill="none"
                      stroke="var(--link)"
                      opacity={0.55}
                    />
                  )),
                )}
              </g>
              <Arrow
                s={s}
                x0={x1}
                y0={x2}
                x1={x1 + 0.3 * r1}
                y1={x2 + 0.3 * r2}
                color="var(--success)"
              />
              <circle cx={s.x(s1)} cy={s.y(s2)} r={5} fill="var(--error)" />
              <circle cx={s.x(x1)} cy={s.y(x2)} r={5} fill="currentColor" />
            </>
          );
        }}
      </Plot>
      <Readout>
        The lowest point (red) is x = A⁻¹b = ({fmt(s1, 3)}, {fmt(s2, 3)}), where
        P<sub>min</sub> = −½bᵀA⁻¹b = {fmt(Pmin, 3)}. At the trial point (black),
        P(x) = {fmt(Px, 3)}, which is above the minimum by ½(x − A⁻¹b)ᵀA(x −
        A⁻¹b) = {fmt(Px - Pmin, 3)}. The green arrow is the residual b − Ax = (
        {fmt(r1, 2)}, {fmt(r2, 2)}), which is −∇P: it points downhill, across
        the level curves, and vanishes only at the bottom. The curves are the
        levels P<sub>min</sub> + ¼, 1, 9⁄4, 4, 25⁄4 and 9.
      </Readout>
    </Viz>
  );
}
