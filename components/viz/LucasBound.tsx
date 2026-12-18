"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Burton's Example 1.1: the Lucas numbers stay below rⁿ, by strong induction, when r + 1 ≤ r² and the two base cases hold. */
export function LucasBound() {
  const [n, setN] = useState(8);
  const [r100, setR100] = useState(175);
  const r = r100 / 100;
  const a: number[] = [0, 1, 3];
  for (let k = 3; k <= n; k++) a.push(a[k - 1] + a[k - 2]);
  const stepOk = r + 1 <= r * r + 1e-12;
  const rows = [];
  let firstFail = 0;
  for (let k = 1; k <= n; k++) {
    const b = r ** k;
    const ok = a[k] < b;
    if (!ok && !firstFail) firstFail = k;
    rows.push(
      <tr key={k}>
        <td className={k === n ? "hot" : undefined}>{k}</td>
        <td>{a[k]}</td>
        <td>{fmt(b, 2)}</td>
        <td>{ok ? "yes" : "no"}</td>
      </tr>,
    );
  }
  const msg = !stepOk
    ? `With r = ${fmt(r, 2)}, r + 1 = ${fmt(r + 1, 2)} is more than r² = ${fmt(r * r, 3)}, so the induction step fails: two terms below r^(k−1) and r^(k−2) need not add to less than r^k.`
    : firstFail
      ? `The step works, since r + 1 ≤ r², but the bound fails at n = ${firstFail}: the base cases a₁ = 1 < r and a₂ = 3 < r² are part of the proof, not a formality.`
      : `Both base cases hold and r + 1 ≤ r², so strong induction gives aₙ < ${fmt(r, 2)}ⁿ for every n. The smallest r with r + 1 ≤ r² is the golden ratio 1.618…, but it fails the base case a₂ = 3; Burton's 7/4 passes both.`;
  return (
    <Viz label="the Lucas numbers against a power">
      <Controls>
        <Stepper label="n" value={n} min={2} max={16} onChange={setN} />
        <Stepper label="r" value={r100} min={150} max={200} step={5} onChange={setR100} format={(v) => fmt(v / 100, 2)} />
      </Controls>
      <div className="viz-table" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>n</th>
              <th>aₙ</th>
              <th>rⁿ</th>
              <th>aₙ &lt; rⁿ</th>
            </tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
      </div>
      <Readout>{msg}</Readout>
    </Viz>
  );
}
