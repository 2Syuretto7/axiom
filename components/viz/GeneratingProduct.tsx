"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const TOP = 24;
const INF = 13;

const factorText = (lo: number, hi: number) => {
  const pw = (e: number) => (e === 0 ? "1" : e === 1 ? "x" : `x^${e}`);
  if (hi >= INF) return `(${pw(lo)} + ${pw(lo + 1)} + ${pw(lo + 2)} + ⋯)`;
  const terms: string[] = [];
  for (let e = lo; e <= hi; e++) terms.push(pw(e));
  return `(${terms.join(" + ")})`;
};

/** Rosen 8.4: the coefficient of x^r in a product of factors counts solutions of e1 + e2 + e3 = r with bounds. */
export function GeneratingProduct() {
  const [lo, setLo] = useState([2, 2, 2]);
  const [hi, setHi] = useState([4, 4, 4]);
  const [r, setR] = useState(8);
  const setAt = (arr: number[], i: number, v: number) => arr.map((x, j) => (j === i ? v : x));
  const H = hi.map((h) => (h >= INF ? TOP : h));
  // multiply the three factors as polynomials truncated at degree TOP
  let coef = [1];
  for (let i = 0; i < 3; i++) {
    const next = new Array(Math.min(TOP, coef.length - 1 + H[i]) + 1).fill(0);
    for (let a = 0; a < coef.length; a++) {
      for (let e = lo[i]; e <= H[i]; e++) {
        if (a + e <= TOP) next[a + e] += coef[a];
      }
    }
    coef = next;
  }
  const sols: string[] = [];
  for (let e1 = lo[0]; e1 <= H[0]; e1++) {
    for (let e2 = lo[1]; e2 <= H[1]; e2++) {
      const e3 = r - e1 - e2;
      if (e3 >= lo[2] && e3 <= H[2]) sols.push(`${e1}+${e2}+${e3}`);
    }
  }
  const count = coef[r] ?? 0;
  return (
    <Viz label="counting with a product of generating functions">
      {[0, 1, 2].map((i) => (
        <Controls key={i}>
          <Stepper
            label={`e${i + 1} at least`}
            value={lo[i]}
            min={0}
            max={6}
            onChange={(v) => {
              setLo(setAt(lo, i, v));
              if (hi[i] < v) setHi(setAt(hi, i, v));
            }}
          />
          <Stepper
            label={`e${i + 1} at most`}
            value={hi[i]}
            min={lo[i]}
            max={INF}
            format={(v) => (v >= INF ? "no limit" : String(v))}
            onChange={(v) => setHi(setAt(hi, i, v))}
          />
        </Controls>
      ))}
      <Controls>
        <Stepper label="r" value={r} min={0} max={TOP} onChange={setR} />
      </Controls>
      <p className="mono-line">
        {factorText(lo[0], hi[0])}·{factorText(lo[1], hi[1])}·{factorText(lo[2], hi[2])}
      </p>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <tbody>
          <tr>
            <th>power of x</th>
            {coef.slice(0, TOP + 1).map((_, k) => (
              <td key={k} className={k === r ? "hot" : ""}>
                {k}
              </td>
            ))}
          </tr>
          <tr>
            <th>coefficient</th>
            {coef.slice(0, TOP + 1).map((c, k) => (
              <td key={k} className={k === r ? "hot" : ""}>
                {c}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        {`The coefficient of x^${r} is ${count}: a term x^${r} arises once for each way of choosing x^e1 from the first factor, x^e2 from the second and x^e3 from the third with e1 + e2 + e3 = ${r}. ${
          count === 0 ? "There are no such choices." : count <= 30 ? `They are ${sols.join(", ")}.` : "There are too many to list."
        } The defaults are Rosen's cookies: eight cookies, three children, each getting two to four.`}
      </Readout>
    </Viz>
  );
}
