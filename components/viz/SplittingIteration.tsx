"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Mat = "k" | "dom" | "bad";
type Method = "jacobi" | "gs" | "sor";
const MATS: Record<
  Mat,
  { label: string; a: [number, number, number, number] }
> = {
  k: { label: "[2 −1; −1 2]", a: [2, -1, -1, 2] },
  dom: { label: "[4 1; 2 5]", a: [4, 1, 2, 5] },
  bad: { label: "[1 2; 2 1]", a: [1, 2, 2, 1] },
};

/** Spectral radius of a real 2 × 2 matrix [p q; r s]. */
function rho2(p: number, q: number, r: number, s: number) {
  const tr = p + s;
  const det = p * s - q * r;
  const disc = tr * tr - 4 * det;
  if (disc >= 0) {
    const d = Math.sqrt(disc);
    return Math.max(Math.abs((tr + d) / 2), Math.abs((tr - d) / 2));
  }
  return Math.sqrt(Math.abs(det));
}

/** Strang 7.4 (splittings A = S − T, Jacobi, Gauss–Seidel and overrelaxation, examples 1 to 3, the spectral radius 7F): iterates for a 2 × 2 system, drawn one component update at a time. */
export function SplittingIteration() {
  const [m, setM] = useState<Mat>("k");
  const [method, setMethod] = useState<Method>("gs");
  const [w, setW] = useState(1.1);
  const [k, setK] = useState(4);
  const [a, b, c, d] = MATS[m].a;
  const sol: [number, number] = [1, 1];
  const rhs: [number, number] = [a + b, c + d];
  const om = method === "sor" ? w : 1;
  // path of points, one per component update (two per Jacobi step drawn as one move)
  const path: [number, number][] = [[0, 0]];
  let x: [number, number] = [0, 0];
  for (let i = 0; i < k; i++) {
    if (method === "jacobi") {
      x = [(rhs[0] - b * x[1]) / a, (rhs[1] - c * x[0]) / d];
      path.push(x);
    } else {
      const x1 = x[0] + om * ((rhs[0] - b * x[1]) / a - x[0]);
      path.push([x1, x[1]]);
      const x2 = x[1] + om * ((rhs[1] - c * x1) / d - x[1]);
      x = [x1, x2];
      path.push(x);
    }
  }
  // iteration matrix S⁻¹T
  let rho: number;
  if (method === "jacobi") rho = rho2(0, -b / a, -c / d, 0);
  else {
    // S = D/ω + L, T = (1/ω − 1)D − U; M = S⁻¹T
    const s11 = a / om;
    const s21 = c;
    const s22 = d / om;
    const t11 = (1 / om - 1) * a;
    const t12 = -b;
    const t22 = (1 / om - 1) * d;
    const m11 = t11 / s11;
    const m12 = t12 / s11;
    const m21 = (-s21 * m11) / s22;
    const m22 = (t22 - s21 * m12) / s22;
    rho = rho2(m11, m12, m21, m22);
  }
  const err = Math.hypot(x[0] - sol[0], x[1] - sol[1]);
  const line = (
    s: { x: (v: number) => number; y: (v: number) => number },
    p: number,
    q: number,
    r: number,
  ) => {
    const pts: [number, number][] =
      Math.abs(q) > 1e-9
        ? [
            [-3, (r + 3 * p) / q],
            [5, (r - 5 * p) / q],
          ]
        : [
            [r / p, -3],
            [r / p, 5],
          ];
    return (
      <line
        x1={s.x(pts[0][0])}
        y1={s.y(pts[0][1])}
        x2={s.x(pts[1][0])}
        y2={s.y(pts[1][1])}
        stroke="currentColor"
        opacity={0.5}
      />
    );
  };

  return (
    <Viz label="Iterating with a splitting">
      <Controls>
        <Choice
          label="matrix"
          options={(Object.keys(MATS) as Mat[]).map((key) => ({
            value: key,
            label: MATS[key].label,
          }))}
          value={m}
          onChange={(v) => setM(v as Mat)}
        />
      </Controls>
      <Controls>
        <Choice
          label="method"
          options={[
            { value: "jacobi", label: "Jacobi" },
            { value: "gs", label: "Gauss–Seidel" },
            { value: "sor", label: "SOR" },
          ]}
          value={method}
          onChange={(v) => setMethod(v as Method)}
        />
        {method === "sor" && (
          <Stepper
            label="ω"
            value={w}
            min={0.5}
            max={1.9}
            step={0.05}
            onChange={setW}
            format={(v) => fmt(v, 2)}
          />
        )}
        <Stepper
          label="steps k"
          value={k}
          min={0}
          max={15}
          step={1}
          onChange={setK}
        />
      </Controls>
      <p className="mono-line">
        Ax = b with b chosen so that x = (1, 1); start at (0, 0)
      </p>
      <Plot
        xmin={-1.5}
        xmax={3}
        ymin={-1.5}
        ymax={3}
        width={360}
        height={360}
        label="the two lines of the system and the path of the iterates"
      >
        {(s) => (
          <>
            {line(s, a, b, rhs[0])}
            {line(s, c, d, rhs[1])}
            <polyline
              points={path.map((p) => `${s.x(p[0])},${s.y(p[1])}`).join(" ")}
              fill="none"
              stroke="var(--link)"
              strokeWidth={2}
            />
            {path.map((p, i) => (
              <circle
                key={i}
                cx={s.x(p[0])}
                cy={s.y(p[1])}
                r={2.5}
                fill="var(--link)"
              />
            ))}
            <circle
              cx={s.x(sol[0])}
              cy={s.y(sol[1])}
              r={5}
              fill="var(--success)"
            />
            <circle cx={s.x(x[0])} cy={s.y(x[1])} r={5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        After {k} steps, x = ({fmt(x[0], 4)}, {fmt(x[1], 4)}) (red); the error
        is {err < 1e-12 ? "0" : err.toExponential(2)}. The spectral radius of
        S⁻¹T is ρ = {fmt(rho, 4)}.{" "}
        {rho < 1
          ? `The error shrinks by about this factor each step, so one more correct digit takes about ${fmt(-1 / Math.log10(Math.max(rho, 1e-12)), 1)} steps.`
          : "Since ρ ≥ 1, the errors do not die out: the iteration fails."}{" "}
        {method === "jacobi"
          ? "Jacobi updates both components from the old vector, so each step is one diagonal move."
          : "Each step updates x₁ and then x₂ using the new x₁, a staircase between the two lines."}
      </Readout>
    </Viz>
  );
}
