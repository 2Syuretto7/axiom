"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { eliminate, q, qmul, qstr, toQ, type Q } from "./linalg";

type Case = "a" | "b" | "c" | "d";
const CASES: Record<Case, { label: string; A: number[][] }> = {
  a: {
    label: "3 × 3",
    A: [
      [1, 1, 3],
      [0, 4, 6],
      [1, 5, 8],
    ],
  },
  b: {
    label: "needs an exchange",
    A: [
      [0, 2, 1],
      [3, 1, 4],
      [6, 2, 5],
    ],
  },
  c: {
    label: "4 × 4",
    A: [
      [1, 2, 3, 0],
      [2, 6, 6, 1],
      [-1, 0, 0, 3],
      [0, 2, 0, 7],
    ],
  },
  d: {
    label: "singular",
    A: [
      [1, 3, 0, 2],
      [-2, -5, 7, 4],
      [3, 5, 2, 1],
      [1, -1, 2, -3],
    ],
  },
};

/** Strang 4.2 (rules 5 to 7), Lay 3.2 (theorem 3), Treil 3.3: elimination computes the determinant as ± the product of the pivots. */
export function DetByElimination() {
  const [c, setC] = useState<Case>("b");
  const [step, setStep] = useState(0);
  const { steps, U, swaps } = eliminate(toQ(CASES[c].A));
  const s = Math.min(step, steps.length - 1);
  const shown = steps[s];
  const swapsSoFar = steps
    .slice(1, s + 1)
    .filter((t) => t.text.startsWith("Exchange")).length;
  const n = U.length;
  const done = s === steps.length - 1;
  const diag = U.map((row, i) => row[i]);
  const prod = diag.reduce<Q>((p, t) => qmul(p, t), q(1));
  const det = swaps % 2 ? qmul(q(-1), prod) : prod;

  return (
    <Viz label="Computing a determinant by elimination">
      <Controls>
        <Choice
          label="matrix"
          value={c}
          onChange={(k) => {
            setC(k);
            setStep(0);
          }}
          options={(Object.keys(CASES) as Case[]).map((k) => ({
            value: k,
            label: CASES[k].label,
          }))}
        />
        <Stepper
          label="step"
          value={s}
          min={0}
          max={steps.length - 1}
          onChange={setStep}
          format={(v) => `${v} of ${steps.length - 1}`}
        />
      </Controls>
      <p style={{ textAlign: "center" }}>{shown.text}</p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <table className="viz-table" aria-label="the matrix after this step">
          <tbody>
            {shown.matrix.map((row, i) => (
              <tr key={i}>
                {row.map((x, j) => (
                  <td
                    key={j}
                    className={
                      shown.pivot && shown.pivot[1] === j && i >= shown.pivot[0]
                        ? "hot"
                        : undefined
                    }
                    style={{ textAlign: "center", minWidth: 40 }}
                  >
                    {qstr(x)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mono-line" style={{ textAlign: "center" }}>
        exchanges so far: {swapsSoFar} · det A = {swapsSoFar % 2 ? "−" : "+"}{" "}
        det(this matrix)
      </p>
      {done && (
        <p className="mono-line" style={{ textAlign: "center" }}>
          det A = {swaps % 2 ? "−" : ""}({diag.map(qstr).join(")(")}) ={" "}
          {qstr(det)}
        </p>
      )}
      <Readout>
        {!done
          ? "Subtracting a multiple of one row from another leaves the determinant alone; each exchange flips its sign. Step on to the triangular end."
          : det.n === 0
            ? `Elimination finds fewer than ${n} pivots: a zero sits on the diagonal of U, so the determinant is zero and the matrix is singular.`
            : `U is triangular, so its determinant is the product of the diagonal, the pivots. With ${swaps} exchange${swaps === 1 ? "" : "s"}, det A = ${swaps % 2 ? "−" : "+"}(product of the pivots).`}
      </Readout>
    </Viz>
  );
}
