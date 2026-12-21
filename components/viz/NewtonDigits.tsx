"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "sqrt2" | "cubic" | "double";

const EX: Record<Key, { name: string; f: (x: number) => number; df: (x: number) => number; root: number; x0: number; note: string }> = {
  sqrt2: { name: "x² − 2 from 2", f: (x) => x * x - 2, df: (x) => 2 * x, root: Math.SQRT2, x0: 2, note: "f′(√2) ≠ 0: the number of correct digits roughly doubles at each step." },
  cubic: { name: "x³ − 2x − 5 from 2", f: (x) => x ** 3 - 2 * x - 5, df: (x) => 3 * x * x - 2, root: 2.0945514815423265, x0: 2, note: "A simple root again, and superconvergence again." },
  double: { name: "(x − 1)² from 0", f: (x) => (x - 1) ** 2, df: (x) => 2 * (x - 1), root: 1, x0: 0, note: "f′(1) = 0: each step only halves the error, so a new correct binary digit per step, one decimal digit every three or four steps." },
};

/** Hubbard section 2.8 (Example 2.8.1, Theorem 2.8.3, exercise 2.8.1): Newton's method superconverges to a root where the derivative is invertible, and converges only linearly to a double root. The table shows each iterate, its error and the number of correct decimal digits. */
export function NewtonDigits() {
  const [key, setKey] = useState<Key>("sqrt2");
  const [n, setN] = useState(5);
  const ex = EX[key];
  const rows: { x: number; e: number }[] = [];
  let x = ex.x0;
  for (let i = 0; i <= n; i++) {
    const e = Math.abs(x - ex.root);
    rows.push({ x, e });
    const d = ex.df(x);
    if (d === 0) break;
    x = x - ex.f(x) / d;
  }
  const digits = (e: number) => (e === 0 ? "all (to machine precision)" : fmt(Math.max(0, -Math.log10(e)), 1));
  return (
    <Viz label="How fast Newton's method gains digits">
      <Controls>
        <Choice label="Equation" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((q) => ({ value: q, label: EX[q].name }))} />
        <Stepper label="steps" value={n} min={1} max={8} onChange={setN} />
      </Controls>
      <table>
        <thead>
          <tr>
            <th>j</th>
            <th>aⱼ</th>
            <th>|aⱼ − root|</th>
            <th>correct digits</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td>{i}</td>
              <td>{r.x.toPrecision(16)}</td>
              <td>{r.e === 0 ? "0" : r.e.toExponential(2)}</td>
              <td>{digits(r.e)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>{`${ex.name}: after ${rows.length - 1} steps the error is ${rows[rows.length - 1].e === 0 ? "below machine precision" : rows[rows.length - 1].e.toExponential(2)}. ${ex.note}`}</Readout>
    </Viz>
  );
}
