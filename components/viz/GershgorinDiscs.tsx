"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { add, c as cx, cfmt, div, mul, sub, type C } from "./cx";

type Mat = "dom" | "k" | "rot";
type M3 = number[][];
const MATS: Record<Mat, { label: string; a: M3 }> = {
  dom: {
    label: "[3 1 1; 0 4 1; 2 2 5]",
    a: [
      [3, 1, 1],
      [0, 4, 1],
      [2, 2, 5],
    ],
  },
  k: {
    label: "[2 −1 0; −1 2 −1; 0 −1 2]",
    a: [
      [2, -1, 0],
      [-1, 2, -1],
      [0, -1, 2],
    ],
  },
  rot: {
    label: "[1 2 0; −2 1 1; 0 1 5]",
    a: [
      [1, 2, 0],
      [-2, 1, 1],
      [0, 1, 5],
    ],
  },
};

/** Roots of λ³ + p λ² + q λ + r by the Durand–Kerner iteration. */
function cubicRoots(p: number, q: number, r: number): C[] {
  const f = (z: C) => add(mul(add(mul(add(z, cx(p)), z), cx(q)), z), cx(r));
  let zs: C[] = [cx(0.4, 0.9), cx(-0.65, 0.72), cx(0.81, -0.5)];
  for (let it = 0; it < 200; it++) {
    zs = zs.map((z, i) => {
      let den = cx(1);
      zs.forEach((w, j) => {
        if (j !== i) den = mul(den, sub(z, w));
      });
      return sub(z, div(f(z), den));
    });
  }
  return zs.map((z) => (Math.abs(z.im) < 1e-9 ? cx(z.re) : z));
}

/** Strang 7.4 (Gershgorin's circle theorem, problems 4, 5 and 17): every eigenvalue lies in a disc centred at a diagonal entry, with radius the sum of the other absolute values in its row. */
export function GershgorinDiscs() {
  const [m, setM] = useState<Mat>("dom");
  const [t, setT] = useState(1);
  const A0 = MATS[m].a;
  const A = A0.map((row, i) => row.map((x, j) => (i === j ? x : t * x)));
  const tr = A[0][0] + A[1][1] + A[2][2];
  const minors =
    A[0][0] * A[1][1] -
    A[0][1] * A[1][0] +
    A[0][0] * A[2][2] -
    A[0][2] * A[2][0] +
    A[1][1] * A[2][2] -
    A[1][2] * A[2][1];
  const det =
    A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) -
    A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) +
    A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
  const eig = cubicRoots(-tr, minors, -det);
  const discs = A.map((row, i) => ({
    c: row[i],
    r: row.reduce((s, x, j) => (j === i ? s : s + Math.abs(x)), 0),
  }));
  const zeroOut = discs.every((d) => Math.abs(d.c) > d.r);

  return (
    <Viz label="Gershgorin discs">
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
        <Stepper
          label="off-diagonal scale t"
          value={t}
          min={0}
          max={1.5}
          step={0.25}
          onChange={setT}
          format={(v) => fmt(v, 2)}
        />
      </Controls>
      <Plot
        xmin={-3}
        xmax={9}
        ymin={-5}
        ymax={5}
        width={460}
        height={380}
        label="the three Gershgorin discs in the complex plane and the three eigenvalues"
      >
        {(s) => (
          <>
            {discs.map((d, i) => (
              <circle
                key={i}
                cx={s.x(d.c)}
                cy={s.y(0)}
                r={Math.max(0.5, s.x(d.c + d.r) - s.x(d.c))}
                fill="var(--link)"
                fillOpacity={0.12}
                stroke="var(--link)"
              />
            ))}
            {eig.map((z, i) => (
              <circle
                key={i}
                cx={s.x(z.re)}
                cy={s.y(z.im)}
                r={5}
                fill="var(--error)"
              />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        Discs:{" "}
        {discs
          .map((d) => `centre ${fmt(d.c, 2)}, radius ${fmt(d.r, 2)}`)
          .join("; ")}
        . Eigenvalues (red): {eig.map((z) => cfmt(z, 3)).join(", ")}. Every
        eigenvalue lies in the union of the discs.{" "}
        {zeroOut
          ? "Zero lies outside every disc, so the matrix is invertible: it is diagonally dominant."
          : "Some disc contains zero, so the theorem alone cannot rule out a zero eigenvalue."}{" "}
        At t = 0 the matrix is diagonal, the discs shrink to points, and the
        eigenvalues are the diagonal entries; as t grows they move out, but stay
        inside the growing discs.
      </Readout>
    </Viz>
  );
}
