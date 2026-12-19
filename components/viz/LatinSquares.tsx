"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Multiplication in the field with 4 elements: 0, 1, 2 = w, 3 = w + 1, where w^2 = w + 1. Addition is bitwise exclusive or. */
const MUL4 = [
  [0, 0, 0, 0],
  [0, 1, 2, 3],
  [0, 2, 3, 1],
  [0, 3, 1, 2],
];

function entry(n: number, a: number, i: number, j: number): number {
  if (n === 4) return MUL4[a][i] ^ j;
  return (a * i + j) % n;
}

/** Lovász 14.5: the squares L_a(i, j) = a i + j over a field are Latin, and two with different a are orthogonal. */
export function LatinSquares() {
  const [n, setN] = useState(4);
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const [view, setView] = useState("pairs");
  const aa = Math.min(a, n - 1);
  const bb = Math.min(b, n - 1);
  const idx = Array.from({ length: n }, (_, i) => i);
  const L = (m: number) => idx.map((i) => idx.map((j) => entry(n, m, i, j)));
  const A = L(aa);
  const B = L(bb);
  const pairs = new Set<string>();
  idx.forEach((i) => idx.forEach((j) => pairs.add(`${A[i][j]},${B[i][j]}`)));
  const magic = idx.map((i) => idx.map((j) => n * A[i][j] + B[i][j] + 1));
  const rowSum = magic[0].reduce((s, x) => s + x, 0);
  const show = (M: (string | number)[][], title: string) => (
    <div style={{ display: "inline-block", margin: "0 0.75rem 0.5rem 0", verticalAlign: "top" }}>
      <div className="mono-line">{title}</div>
      <table className="viz-table viz-table-tight">
        <tbody>
          {M.map((row, i) => (
            <tr key={i}>
              {row.map((x, j) => (
                <td key={j} style={{ textAlign: "center", minWidth: "2.2em" }}>
                  {x}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return (
    <Viz label="Orthogonal Latin squares">
      <Controls>
        <Choice
          label="n"
          options={[3, 4, 5, 7].map((q) => ({ value: `${q}`, label: `${q}` }))}
          value={`${n}`}
          onChange={(v) => {
            setN(Number(v));
            setA(1);
            setB(2);
          }}
        />
        <Stepper label="first square a" value={aa} min={1} max={n - 1} onChange={setA} />
        <Stepper label="second square b" value={bb} min={1} max={n - 1} onChange={setB} />
        <Choice
          label="show"
          options={[
            { value: "pairs", label: "superimposed pairs" },
            { value: "magic", label: "magic square" },
          ]}
          value={view}
          onChange={setView}
        />
      </Controls>
      <div>
        {show(A, `first square, a = ${aa}`)}
        {show(B, `second square, b = ${bb}`)}
        {view === "pairs"
          ? show(
              idx.map((i) => idx.map((j) => `${A[i][j]}${B[i][j]}`)),
              "pairs",
            )
          : show(magic, `${n} × first + second + 1`)}
      </div>
      <Readout>
        Entry in row i, column j: {n === 4 ? "a·i + j in the field with 4 elements (2 stands for w, 3 for w + 1)" : `a·i + j modulo ${n}`}. The superimposed squares contain {pairs.size} different pairs out of {n * n}
        {pairs.size === n * n ? ", every pair exactly once: the squares are orthogonal." : ": they are not orthogonal."}
        {view === "magic"
          ? ` Every row and column of the magic square adds up to ${rowSum}; ${pairs.size === n * n ? `orthogonality makes its entries the numbers 1 to ${n * n}, each once.` : "but some entries repeat, because the squares are not orthogonal."}`
          : ""}
      </Readout>
    </Viz>
  );
}
