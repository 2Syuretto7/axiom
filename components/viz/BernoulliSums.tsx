"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

type Q = [number, number];
const red = ([p, q]: Q): Q => {
  const g = gcd(p, q) || 1;
  return q < 0 ? [-p / g, -q / g] : [p / g, q / g];
};
const add = (a: Q, b: Q): Q => red([a[0] * b[1] + b[0] * a[1], a[1] * b[1]]);
const scale = (a: Q, c: number, d = 1): Q => red([a[0] * c, a[1] * d]);
const show = ([p, q]: Q) => (q === 1 ? String(p) : `${p}/${q}`);

const MAXM = 10;

function binom(a: number, b: number): number {
  if (b < 0 || a < b) return 0;
  let r = 1;
  for (let i = 1; i <= b; i++) r = (r * (a - b + i)) / i;
  return Math.round(r);
}

/** B_0 .. B_N from sum_j C(m+1, j) B_j = [m = 0]. */
function bernoulli(N: number): Q[] {
  const B: Q[] = [[1, 1]];
  for (let m = 1; m <= N; m++) {
    let s: Q = [0, 1];
    for (let j = 0; j < m; j++) s = add(s, scale(B[j], binom(m + 1, j)));
    B.push(scale(s, -1, m + 1));
  }
  return B;
}

/** Concrete Mathematics 6.5: Bernoulli numbers and Bernoulli's formula for sums of powers. */
export function BernoulliSums() {
  const [m, setM] = useState(4);
  const [n, setN] = useState(5);
  const B = bernoulli(12);
  const coeffs: { power: number; c: Q }[] = [];
  for (let k = 0; k <= m; k++) {
    const c = scale(B[k], binom(m + 1, k), m + 1);
    if (c[0] !== 0) coeffs.push({ power: m + 1 - k, c });
  }
  const poly = coeffs
    .map(({ power, c }, i) => {
      const neg = c[0] < 0;
      const mag = show([Math.abs(c[0]), c[1]]);
      const body = `${mag === "1" ? "" : mag}n${power === 1 ? "" : `^${power}`}`;
      return i === 0 ? (neg ? `−${body}` : body) : `${neg ? " − " : " + "}${body}`;
    })
    .join("");
  let direct = 0;
  for (let k = 0; k < n; k++) direct += Math.pow(k, m);
  let formula = 0;
  for (const { power, c } of coeffs) formula += (c[0] / c[1]) * Math.pow(n, power);
  return (
    <Viz label="Bernoulli numbers and sums of powers">
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <tbody>
          <tr>
            <th>k</th>
            {B.map((_, k) => (
              <td key={k} className={k <= m ? "viz-cell mark" : ""}>
                {k}
              </td>
            ))}
          </tr>
          <tr>
            <th>B_k</th>
            {B.map((b, k) => (
              <td key={k} className={k <= m ? "viz-cell mark" : ""}>
                {show(b)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Controls>
        <Stepper label="m" value={m} min={0} max={MAXM} onChange={setM} />
        <Stepper label="n" value={n} min={1} max={12} onChange={setN} />
      </Controls>
      <Readout>
        {`S_${m}(n) = 0^${m} + 1^${m} + ... + (n − 1)^${m} = ${poly}, using the marked Bernoulli numbers: the coefficient of n^(${m} + 1 − k) is C(${m + 1}, k) B_k / ${m + 1}. At n = ${n}: adding the powers gives ${direct.toLocaleString("en-IN")}, and the polynomial gives ${Math.round(formula).toLocaleString("en-IN")}.`}
      </Readout>
    </Viz>
  );
}
