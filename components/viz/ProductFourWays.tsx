"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { num } from "./linalg";

const A = [
  [2, 3],
  [4, 0],
  [1, -1],
];
const B = [
  [1, 2, 0],
  [5, -1, 2],
];
const m = A.length;
const n = B.length;
const p = B[0].length;
const AB = A.map((r) => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));

type Way = "entry" | "column" | "row" | "outer";

function Grid({ M, hot, faint }: { M: (number | string)[][]; hot: (i: number, j: number) => boolean; faint?: (i: number, j: number) => boolean }) {
  return (
    <table className="viz-table">
      <tbody>
        {M.map((r, i) => (
          <tr key={i}>
            {r.map((x, j) => (
              <td key={j} className={hot(i, j) ? "hot" : undefined} style={faint?.(i, j) ? { opacity: 0.3 } : undefined}>
                {typeof x === "number" ? num(x) : x}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Strang 1.4 (1C, 1D and problem 19), Lay 2.4: four ways to see the same product AB. */
export function ProductFourWays() {
  const [way, setWay] = useState<Way>("entry");
  const [k, setK] = useState(1);
  const max = way === "entry" ? m * p : way === "column" ? p : way === "row" ? m : n;
  const kk = Math.min(k, max);
  const ei = Math.floor((kk - 1) / p);
  const ej = (kk - 1) % p;
  type Hot = (i: number, j: number) => boolean;
  const never: Hot = () => false;
  let hotA: Hot = never;
  let hotB: Hot = never;
  let hotC: Hot = never;
  let shown: (number | string)[][] = AB;
  let text = "";
  if (way === "entry") {
    hotA = (i) => i === ei;
    hotB = (_i, j) => j === ej;
    hotC = (i, j) => i === ei && j === ej;
    text = `Entry (${ei + 1}, ${ej + 1}) is row ${ei + 1} of A times column ${ej + 1} of B: ${A[ei].map((a, t) => `${num(a)}·${num(B[t][ej])}`).join(" + ")} = ${num(AB[ei][ej])}.`;
  } else if (way === "column") {
    hotB = (_i, j) => j === kk - 1;
    hotC = (_i, j) => j === kk - 1;
    text = `Column ${kk} of AB is A times column ${kk} of B: ${num(B[0][kk - 1])}(column 1 of A) + ${num(B[1][kk - 1])}(column 2 of A). Every column of AB is a combination of the columns of A.`;
  } else if (way === "row") {
    hotA = (i) => i === kk - 1;
    hotC = (i) => i === kk - 1;
    text = `Row ${kk} of AB is row ${kk} of A times B: ${num(A[kk - 1][0])}(row 1 of B) + ${num(A[kk - 1][1])}(row 2 of B). Every row of AB is a combination of the rows of B.`;
  } else {
    hotA = (_i, j) => j === kk - 1;
    hotB = (i) => i === kk - 1;
    shown = A.map((r) => B[0].map((_, j) => r.slice(0, kk).reduce((s, a, t) => s + a * B[t][j], 0)));
    hotC = () => true;
    text = `Column ${kk} of A times row ${kk} of B is a whole ${m} by ${p} matrix. Adding these pieces for k = 1 to ${kk} gives the running total shown; after all ${n} pieces it is AB.`;
  }
  return (
    <Viz label="Four ways to multiply AB">
      <Controls>
        <Choice
          label="way"
          value={way}
          onChange={(w: Way) => {
            setWay(w);
            setK(1);
          }}
          options={[
            { value: "entry", label: "row times column" },
            { value: "column", label: "A times columns" },
            { value: "row", label: "rows times B" },
            { value: "outer", label: "columns times rows" },
          ]}
        />
        <Stepper label="piece" value={kk} min={1} max={max} onChange={setK} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <Grid M={A} hot={hotA} />
        <Grid M={B} hot={hotB} />
        <span>=</span>
        <Grid M={shown} hot={hotC} faint={way === "entry" ? (i, j) => i * p + j > kk - 1 : undefined} />
      </div>
      <Readout>{text}</Readout>
    </Viz>
  );
}
