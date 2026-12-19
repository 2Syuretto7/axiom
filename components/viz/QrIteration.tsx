"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Mat = "k" | "h";
type Shift = "none" | "corner";
type M3 = number[][];
const MATS: Record<Mat, { label: string; a: M3 }> = {
  k: {
    label: "[2 −1 0; −1 2 −1; 0 −1 2]",
    a: [
      [2, -1, 0],
      [-1, 2, -1],
      [0, -1, 2],
    ],
  },
  h: {
    label: "[1 −1 0; −1 0 1; 0 1 1]",
    a: [
      [1, -1, 0],
      [-1, 0, 1],
      [0, 1, 1],
    ],
  },
};

const dot = (u: number[], v: number[]) =>
  u[0] * v[0] + u[1] * v[1] + u[2] * v[2];

/** QR of a 3 × 3 matrix by Gram–Schmidt on the columns; the third column of Q is the cross product of the first two, so a singular A causes no division by zero. */
function qr(A: M3): { Q: M3; R: M3 } {
  const col = (j: number) => [A[0][j], A[1][j], A[2][j]];
  const a1 = col(0);
  const a2 = col(1);
  const a3 = col(2);
  const n1 = Math.hypot(...a1);
  const q1 = n1 > 1e-300 ? a1.map((x) => x / n1) : [1, 0, 0];
  const r12 = dot(q1, a2);
  const w = a2.map((x, i) => x - r12 * q1[i]);
  const n2 = Math.hypot(...w);
  let q2: number[];
  if (n2 > 1e-14) q2 = w.map((x) => x / n2);
  else {
    const e = Math.abs(q1[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const t = e.map((x, i) => x - dot(q1, e) * q1[i]);
    const nt = Math.hypot(...t);
    q2 = t.map((x) => x / nt);
  }
  const q3 = [
    q1[1] * q2[2] - q1[2] * q2[1],
    q1[2] * q2[0] - q1[0] * q2[2],
    q1[0] * q2[1] - q1[1] * q2[0],
  ];
  const Q = [0, 1, 2].map((i) => [q1[i], q2[i], q3[i]]);
  const R = [
    [n1, r12, dot(q1, a3)],
    [0, n2, dot(q2, a3)],
    [0, 0, dot(q3, a3)],
  ];
  return { Q, R };
}

const mulM = (X: M3, Y: M3): M3 =>
  X.map((row) =>
    [0, 1, 2].map(
      (j) => row[0] * Y[0][j] + row[1] * Y[1][j] + row[2] * Y[2][j],
    ),
  );

/** Strang 7.3 (the QR algorithm, shifts by the corner entry, tridiagonal form is kept, problems 8 and 9): factor A_k − αI = QR, reverse to A_{k+1} = RQ + αI, and watch the subdiagonal die out. */
export function QrIteration() {
  const [m, setM] = useState<Mat>("k");
  const [shift, setShift] = useState<Shift>("none");
  const [k, setK] = useState(3);
  const hist: M3[] = [MATS[m].a.map((r) => [...r])];
  const offs: [number, number][] = [];
  const rec = (A: M3) => offs.push([Math.abs(A[1][0]), Math.abs(A[2][1])]);
  rec(hist[0]);
  for (let i = 0; i < 12; i++) {
    const A = hist[i];
    const al = shift === "corner" ? A[2][2] : 0;
    const B = A.map((row, r) => row.map((x, j) => (r === j ? x - al : x)));
    const { Q, R } = qr(B);
    const N = mulM(R, Q).map((row, r) =>
      row.map((x, j) => (r === j ? x + al : x)),
    );
    hist.push(N);
    rec(N);
  }
  const Ak = hist[k];
  const lg = (x: number) => Math.max(-16, Math.log10(Math.max(x, 1e-16)));

  return (
    <Viz label="The QR algorithm">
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
          label="shift"
          options={[
            { value: "none", label: "no shift" },
            { value: "corner", label: "shift by the corner entry" },
          ]}
          value={shift}
          onChange={(v) => setShift(v as Shift)}
        />
        <Stepper
          label="step k"
          value={k}
          min={0}
          max={12}
          step={1}
          onChange={setK}
        />
      </Controls>
      <table
        className="viz-table"
        aria-label={`the matrix after ${k} QR steps`}
      >
        <tbody>
          {Ak.map((row, i) => (
            <tr key={i}>
              {row.map((x, j) => (
                <td
                  key={j}
                  className={
                    Math.abs(i - j) === 1 && Math.abs(x) > 1e-3
                      ? "hot"
                      : undefined
                  }
                >
                  {Math.abs(x) < 5e-13
                    ? "0"
                    : Math.abs(x) < 1e-3
                      ? x.toExponential(1)
                      : fmt(x, 5)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Plot
        xmin={0}
        xmax={12}
        ymin={-16}
        ymax={1}
        width={440}
        height={260}
        label="log base 10 of the two subdiagonal entries against the step number"
      >
        {(s) => (
          <>
            {[0, 1].map((e) => (
              <polyline
                key={e}
                points={offs
                  .map((o, i) => `${s.x(i)},${s.y(lg(o[e]))}`)
                  .join(" ")}
                fill="none"
                stroke={e === 0 ? "var(--link)" : "var(--error)"}
                strokeWidth={2}
              />
            ))}
            <line
              x1={s.x(k)}
              y1={s.y(-16)}
              x2={s.x(k)}
              y2={s.y(1)}
              stroke="currentColor"
              strokeDasharray="4 3"
            />
          </>
        )}
      </Plot>
      <Readout>
        A<sub>{k}</sub> is shown above; it stays symmetric and tridiagonal, and
        has the same eigenvalues as A at every step. The plot shows log₁₀ of
        |a₂₁| (blue) and |a₃₂| (red). Without a shift the subdiagonal shrinks by
        a fixed factor each step, the ratio of neighbouring eigenvalues
        {shift === "none" && offs[12][1] > 1e-3
          ? "; here two eigenvalues, 1 and −1, have the same size, and the lower corner never settles"
          : ""}
        . Shifting by the corner entry makes |a₃₂| collapse within a few steps,
        and the corner entry is then an eigenvalue: {fmt(hist[12][2][2], 8)}{" "}
        after 12 steps. The tiny entries are rounded off at 10⁻¹⁶.
      </Readout>
    </Viz>
  );
}
