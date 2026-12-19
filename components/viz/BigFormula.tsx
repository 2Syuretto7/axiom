"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Case = "a" | "b" | "c" | "d";
const CASES: Record<Case, { label: string; A: number[][] }> = {
  a: {
    label: "3 × 3",
    A: [
      [2, 1, 3],
      [1, 4, 0],
      [5, 2, 1],
    ],
  },
  b: {
    label: "3 × 3, singular",
    A: [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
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
  d: {
    label: "4 × 4, one term",
    A: [
      [0, 0, 1, 2],
      [0, 3, 4, 5],
      [6, 7, 8, 9],
      [0, 0, 0, 1],
    ],
  },
};

function permutations(n: number): number[][] {
  if (n === 1) return [[0]];
  const out: number[][] = [];
  for (const p of permutations(n - 1)) {
    for (let k = n - 1; k >= 0; k--)
      out.push([...p.slice(0, k), n - 1, ...p.slice(k)]);
  }
  return out.sort((x, y) => {
    for (let i = 0; i < n; i++) if (x[i] !== y[i]) return x[i] - y[i];
    return 0;
  });
}

function disorders(p: number[]): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < p.length; i++)
    for (let j = i + 1; j < p.length; j++)
      if (p[i] > p[j]) out.push([p[i] + 1, p[j] + 1]);
  return out;
}

const sgn = (x: number) => (x < 0 ? "−" : "+");
const abs = (x: number) => String(Math.abs(x));
const paren = (x: number) => (x < 0 ? `(−${-x})` : String(x));

/** Strang 4.3 (the big formula, equation 6), Treil 3.4 (formal definition, sign by counting disorders): the determinant as a signed sum over permutations. */
export function BigFormula() {
  const [c, setC] = useState<Case>("a");
  const [only, setOnly] = useState<"all" | "nonzero">("all");
  const [step, setStep] = useState(0);
  const A = CASES[c].A;
  const n = A.length;
  const all = permutations(n).map((p) => {
    const inv = disorders(p);
    const sign = inv.length % 2 ? -1 : 1;
    const prod = p.reduce((s, col, row) => s * A[row][col], 1);
    return { p, inv, sign, prod, term: sign * prod };
  });
  const list = only === "all" ? all : all.filter((t) => t.prod !== 0);
  const s = Math.min(step, list.length - 1);
  const t = list[s];
  const running = list.slice(0, s + 1).reduce((sum, x) => sum + x.term, 0);
  const total = all.reduce((sum, x) => sum + x.term, 0);
  const done = s === list.length - 1;

  return (
    <Viz label="The big formula, one permutation at a time">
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
        <Choice
          label="terms"
          value={only}
          onChange={(k) => {
            setOnly(k);
            setStep(0);
          }}
          options={[
            { value: "all", label: `all ${all.length}` },
            { value: "nonzero", label: "nonzero only" },
          ]}
        />
        <Stepper
          label="term"
          value={s}
          min={0}
          max={list.length - 1}
          onChange={setStep}
          format={(v) => `${v + 1} of ${list.length}`}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <table
          className="viz-table"
          aria-label="the matrix with the entries of this term marked"
        >
          <tbody>
            {A.map((row, i) => (
              <tr key={i}>
                {row.map((x, j) => (
                  <td
                    key={j}
                    className={t.p[i] === j ? "hot" : undefined}
                    style={{ textAlign: "center", minWidth: 40 }}
                  >
                    {x < 0 ? `−${-x}` : x}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mono-line" style={{ textAlign: "center" }}>
        columns down the rows: ({t.p.map((x) => x + 1).join(", ")}) · disorders:{" "}
        {t.inv.length === 0
          ? "none"
          : t.inv.map(([a, b]) => `${a} before ${b}`).join(", ")}{" "}
        · {t.inv.length % 2 ? "odd" : "even"}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        term = {t.sign < 0 ? "−" : "+"}
        {t.p.map((col, row) => paren(A[row][col])).join("·")} ={" "}
        {t.term < 0 ? "−" : ""}
        {abs(t.term)} · running sum = {running < 0 ? "−" : ""}
        {abs(running)}
      </p>
      {done && (
        <p className="mono-line" style={{ textAlign: "center" }}>
          det A = {total < 0 ? "−" : ""}
          {abs(total)}
        </p>
      )}
      <Readout>
        {t.prod === 0
          ? "This choice lands on a zero entry, so the whole term vanishes. Most terms of a sparse matrix die this way."
          : `One entry from each row and each column. ${t.inv.length} pair${t.inv.length === 1 ? " is" : "s are"} out of order, so the permutation is ${t.inv.length % 2 ? "odd and the term carries a minus sign" : "even and the term keeps a plus sign"} (${sgn(t.sign)}1 is the determinant of the permutation matrix with 1s in the marked places).`}
      </Readout>
    </Viz>
  );
}
