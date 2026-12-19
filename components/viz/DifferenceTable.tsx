"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type F = "x2" | "x3" | "ff2" | "ff3" | "pow2" | "harm";

const fall = (x: number, m: number) => {
  let p = 1;
  for (let i = 0; i < m; i++) p *= x - i;
  return p;
};
const H = (x: number) => {
  let h = 0;
  for (let k = 1; k <= x; k++) h += 1 / k;
  return h;
};

const FS: Record<F, { label: string; f: (x: number) => number; note: string }> = {
  x2: { label: "x²", f: (x) => x * x, note: "Δ(x²) = 2x + 1: ordinary powers leave an untidy extra term." },
  x3: { label: "x³", f: (x) => x ** 3, note: "Δ(x³) = 3x² + 3x + 1, again untidy; the third differences are constant, 6 = 3!." },
  ff2: { label: "x(x−1)", f: (x) => fall(x, 2), note: "Δ(x^(2 falling)) = 2x: falling powers behave like x^m does under d/dx." },
  ff3: { label: "x(x−1)(x−2)", f: (x) => fall(x, 3), note: "Δ(x^(3 falling)) = 3x(x−1), exactly 3 times the next falling power down." },
  pow2: { label: "2^x", f: (x) => 2 ** x, note: "Δ(2^x) = 2^x: in finite calculus, 2 plays the part of e." },
  harm: { label: "H_x", f: H, note: "Δ(H_x) = 1/(x+1) = x^(−1 falling): H_x plays the part of ln x." },
};

const show = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(4).replace(/0+$/, ""));

/** A difference table: rows f, Δf, Δ²f, Δ³f for x = 0 … 8. */
export function DifferenceTable() {
  const [f, setF] = useState<F>("ff3");
  const xs = Array.from({ length: 9 }, (_, i) => i);
  const rows: number[][] = [xs.map(FS[f].f)];
  for (let d = 1; d <= 3; d++) {
    const prev = rows[d - 1];
    rows.push(prev.slice(0, -1).map((v, i) => prev[i + 1] - v));
  }
  const names = ["f(x)", "Δf", "Δ²f", "Δ³f"];
  return (
    <Viz label="difference table">
      <Controls>
        <Choice label="function" value={f} onChange={setF} options={(Object.keys(FS) as F[]).map((k) => ({ value: k, label: FS[k].label }))} />
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>x</th>
            {xs.map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, d) => (
            <tr key={d}>
              <th>{names[d]}</th>
              {xs.map((x) => (
                <td key={x}>{x < r.length ? show(r[x]) : ""}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>{`f(x) = ${FS[f].label}. Each row lists the differences of the row above, Δf(x) = f(x+1) − f(x). ${FS[f].note}`}</Readout>
    </Viz>
  );
}
