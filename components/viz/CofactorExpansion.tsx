"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { det } from "./linalg";

type Case = "a" | "b" | "c";
const CASES: Record<Case, { label: string; A: number[][] }> = {
  a: {
    label: "3 × 3",
    A: [
      [1, 5, 0],
      [2, 4, -1],
      [0, -2, 0],
    ],
  },
  b: {
    label: "4 × 4 with zeros",
    A: [
      [5, -7, 2, 2],
      [0, 3, 0, -4],
      [-5, -8, 0, 3],
      [0, 5, 0, -6],
    ],
  },
  c: {
    label: "4 × 4 tridiagonal",
    A: [
      [2, -1, 0, 0],
      [-1, 2, -1, 0],
      [0, -1, 2, -1],
      [0, 0, -1, 2],
    ],
  },
};

const m = (x: number) => (x < 0 ? `−${-x}` : String(x));

/** Strang 4.3 (expansion in cofactors, 4B), Lay 3.1 (theorem 1), Treil 3.5: the determinant as a row or column of entries times their cofactors. */
export function CofactorExpansion() {
  const [c, setC] = useState<Case>("a");
  const [line, setLine] = useState("r1");
  const [step, setStep] = useState(0);
  const A = CASES[c].A;
  const n = A.length;
  const byRow = line[0] === "r";
  const fixed = Math.min(Number(line.slice(1)), n) - 1;
  const k = Math.min(step, n - 1);
  const pos = (t: number): [number, number] =>
    byRow ? [fixed, t] : [t, fixed];
  const parts = Array.from({ length: n }, (_, t) => {
    const [i, j] = pos(t);
    const minor = A.filter((_, r) => r !== i).map((row) =>
      row.filter((_, cc) => cc !== j),
    );
    const sign = (i + j) % 2 ? -1 : 1;
    const md = det(minor);
    return { i, j, minor, sign, md, cof: sign * md, term: A[i][j] * sign * md };
  });
  const p = parts[k];
  const running = parts.slice(0, k + 1).reduce((s, x) => s + x.term, 0);
  const lineZeros = parts.filter((x) => A[x.i][x.j] === 0).length;
  const lines = [
    ...Array.from({ length: n }, (_, t) => ({
      value: `r${t + 1}`,
      label: `row ${t + 1}`,
    })),
    ...Array.from({ length: n }, (_, t) => ({
      value: `c${t + 1}`,
      label: `col ${t + 1}`,
    })),
  ];

  return (
    <Viz label="Expanding a determinant in cofactors">
      <Controls>
        <Choice
          label="matrix"
          value={c}
          onChange={(v) => {
            setC(v);
            setStep(0);
            if (Number(line.slice(1)) > CASES[v].A.length) setLine("r1");
          }}
          options={(Object.keys(CASES) as Case[]).map((v) => ({
            value: v,
            label: CASES[v].label,
          }))}
        />
      </Controls>
      <Controls>
        <Choice
          label="expand along"
          value={line}
          onChange={(v) => {
            setLine(v);
            setStep(0);
          }}
          options={lines}
        />
      </Controls>
      <Controls>
        <Stepper
          label="entry"
          value={k}
          min={0}
          max={n - 1}
          onChange={setStep}
          format={(v) => `${v + 1} of ${n}`}
        />
      </Controls>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 32,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <table
          className="viz-table"
          aria-label="the matrix, with the row and column of this entry struck out"
        >
          <tbody>
            {A.map((row, i) => (
              <tr key={i}>
                {row.map((x, j) => (
                  <td
                    key={j}
                    className={i === p.i && j === p.j ? "hot" : undefined}
                    style={{
                      textAlign: "center",
                      minWidth: 36,
                      opacity:
                        (i === p.i || j === p.j) && !(i === p.i && j === p.j)
                          ? 0.25
                          : 1,
                    }}
                  >
                    {m(x)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <table
          className="viz-table"
          aria-label="the minor left after deleting that row and column"
        >
          <tbody>
            {p.minor.map((row, i) => (
              <tr key={i}>
                {row.map((x, j) => (
                  <td key={j} style={{ textAlign: "center", minWidth: 36 }}>
                    {m(x)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mono-line" style={{ textAlign: "center" }}>
        a{p.i + 1}
        {p.j + 1} = {m(A[p.i][p.j])} · sign (−1)^({p.i + 1}+{p.j + 1}) ={" "}
        {p.sign < 0 ? "−" : "+"} · det M{p.i + 1}
        {p.j + 1} = {m(p.md)} · cofactor C{p.i + 1}
        {p.j + 1} = {m(p.cof)}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        term = {m(A[p.i][p.j])} × {m(p.cof)} = {m(p.term)} · running sum ={" "}
        {m(running)}
        {k === n - 1 ? ` = det A` : ""}
      </p>
      <Readout>
        {A[p.i][p.j] === 0
          ? "This entry is zero, so its cofactor never needs computing. That is why one expands along the row or column with the most zeros."
          : `Delete row ${p.i + 1} and column ${p.j + 1}; the ${n - 1} × ${n - 1} determinant that is left, with the checkerboard sign, is the cofactor. ${
              lineZeros > 0
                ? `This line has ${lineZeros} zero${lineZeros === 1 ? "" : "s"}, so only ${n - lineZeros} cofactor${n - lineZeros === 1 ? "" : "s"} matter.`
                : "Every line gives the same total; try another."
            }`}
      </Readout>
    </Viz>
  );
}
