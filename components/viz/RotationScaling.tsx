"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Pair = [number, number];
type Case = "ellipse" | "inward" | "outward";
// λ = a − bi with eigenvector v = re + i·im (Lay's convention), so A = PCP⁻¹ with P = [re im], C = [a −b; b a].
const CASES: Record<
  Case,
  {
    label: string;
    A: [number, number, number, number];
    a: number;
    b: number;
    re: Pair;
    im: Pair;
  }
> = {
  ellipse: {
    label: "[.5 −.6; .75 1.1]",
    A: [0.5, -0.6, 0.75, 1.1],
    a: 0.8,
    b: 0.6,
    re: [-0.4, 1],
    im: [-0.8, 0],
  },
  inward: {
    label: "[.8 .5; −.1 1]",
    A: [0.8, 0.5, -0.1, 1],
    a: 0.9,
    b: 0.2,
    re: [1, 1],
    im: [2, 0],
  },
  outward: {
    label: "[1 −.5; .5 1]",
    A: [1, -0.5, 0.5, 1],
    a: 1,
    b: 0.5,
    re: [0, 1],
    im: [-1, 0],
  },
};

const f2 = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return r < 0 ? `−${-r}` : String(r);
};

/** Lay 5.5 (theorem 9, rotation and scaling), Strang 5.5, Treil 4.2: a real 2 by 2 matrix with complex eigenvalues a ± bi turns by the angle of λ and scales by |λ|, in the coordinates of Re v and Im v. */
export function RotationScaling() {
  const [c, setC] = useState<Case>("ellipse");
  const [k, setK] = useState(12);
  const { A, a, b, re, im } = CASES[c];
  const x0: Pair = [1, 0.5];
  const orbit: Pair[] = [x0];
  for (let i = 0; i < k; i++) {
    const [x, y] = orbit[i];
    orbit.push([A[0] * x + A[1] * y, A[2] * x + A[3] * y]);
  }
  const det = re[0] * im[1] - im[0] * re[1];
  const toP = ([x, y]: Pair): Pair => [
    (x * im[1] - im[0] * y) / det,
    (re[0] * y - x * re[1]) / det,
  ];
  const pOrbit = orbit.map(toP);
  const r = Math.hypot(a, b);
  const phi = (Math.atan2(b, a) * 180) / Math.PI;
  const span = (pts: Pair[]) =>
    Math.max(1.5, ...pts.flatMap(([x, y]) => [Math.abs(x), Math.abs(y)])) *
    1.15;
  const R1 = span(orbit);
  const R2 = span(pOrbit);
  const path = (
    p: Pair[],
    s: { x: (n: number) => number; y: (n: number) => number },
  ) => p.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ");
  const last = orbit[orbit.length - 1];
  const pLast = pOrbit[pOrbit.length - 1];

  return (
    <Viz label="Complex eigenvalues: turning and scaling">
      <Controls>
        <Choice
          label="matrix"
          value={c}
          onChange={setC}
          options={(Object.keys(CASES) as Case[]).map((key) => ({
            value: key,
            label: CASES[key].label,
          }))}
        />
        <Stepper label="steps k" value={k} min={0} max={40} onChange={setK} />
      </Controls>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Plot
          xmin={-R1}
          xmax={R1}
          ymin={-R1}
          ymax={R1}
          width={320}
          height={320}
          label="the points x, Ax, A²x, … in standard coordinates"
        >
          {(s) => (
            <>
              <polyline
                points={path(orbit, s)}
                fill="none"
                stroke="var(--link)"
                opacity={0.5}
              />
              {orbit.map(([x, y], i) => (
                <circle
                  key={i}
                  cx={s.x(x)}
                  cy={s.y(y)}
                  r={i === 0 ? 4 : 2.5}
                  fill={i === 0 ? "currentColor" : "var(--link)"}
                />
              ))}
              <circle
                cx={s.x(last[0])}
                cy={s.y(last[1])}
                r={5}
                fill="var(--error)"
              />
            </>
          )}
        </Plot>
        <Plot
          xmin={-R2}
          xmax={R2}
          ymin={-R2}
          ymax={R2}
          width={320}
          height={320}
          label="the same points in the coordinates of Re v and Im v"
        >
          {(s) => (
            <>
              <circle
                cx={s.x(0)}
                cy={s.y(0)}
                r={s.x(Math.hypot(...pOrbit[0])) - s.x(0)}
                fill="none"
                stroke="currentColor"
                strokeDasharray="4 3"
                opacity={0.4}
              />
              <polyline
                points={path(pOrbit, s)}
                fill="none"
                stroke="var(--link)"
                opacity={0.5}
              />
              {pOrbit.map(([x, y], i) => (
                <circle
                  key={i}
                  cx={s.x(x)}
                  cy={s.y(y)}
                  r={i === 0 ? 4 : 2.5}
                  fill={i === 0 ? "currentColor" : "var(--link)"}
                />
              ))}
              <circle
                cx={s.x(pLast[0])}
                cy={s.y(pLast[1])}
                r={5}
                fill="var(--error)"
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        left: x<sub>k</sub> = A<sup>k</sup>x<sub>0</sub> · right: the same
        points in the coordinates of Re v and Im v, where A acts as C = [a −b; b
        a] · dashed: the starting circle
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        λ = {f2(a)} ± {f2(b)}i · |λ| = {f2(r)} · angle = {f2(phi)}° · Re v = (
        {f2(re[0])}, {f2(re[1])}), Im v = ({f2(im[0])}, {f2(im[1])})
      </p>
      <Readout>
        {`In the right-hand coordinates every step turns by ${f2(phi)}° and multiplies the distance by |λ| = ${f2(r)}. ${
          Math.abs(r - 1) < 1e-9
            ? "|λ| = 1, so the points stay on the circle, which in standard coordinates is an ellipse."
            : r < 1
              ? "|λ| < 1, so the points spiral in to 0."
              : "|λ| > 1, so the points spiral out."
        }`}
      </Readout>
    </Viz>
  );
}
