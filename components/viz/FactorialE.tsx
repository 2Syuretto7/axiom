"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** If e = p/q then q!·e is an integer; but n!·e = (an integer) + (a number strictly between 0 and 1) for every n ≥ 1. */
export function FactorialE() {
  const [n, setN] = useState(4);
  // n!·Σ_{k≤n} 1/k! = Σ n!/k!, an integer; computed exactly with BigInt.
  let integer = BigInt(0);
  for (let k = 0; k <= n; k++) {
    let t = BigInt(1);
    for (let j = k + 1; j <= n; j++) t *= BigInt(j);
    integer += t;
  }
  // The tail n!·Σ_{k>n} 1/k! = 1/(n+1) + 1/((n+1)(n+2)) + ...
  let tail = 0;
  let term = 1;
  for (let j = n + 1; j < n + 40; j++) {
    term /= j;
    tail += term;
  }
  return (
    <Viz label="Why e is irrational">
      <Controls>
        <Stepper label="n" value={n} min={1} max={20} onChange={setN} />
      </Controls>
      <table className="viz-table">
        <tbody>
          <tr>
            <td>n!(1 + 1/1! + … + 1/n!)</td>
            <td className="mono-line">{integer.toString()}</td>
          </tr>
          <tr className="hot">
            <td>n!·e − that integer</td>
            <td className="mono-line">{fmt(tail, 8)}</td>
          </tr>
          <tr>
            <td>bounds 1/(n + 1) and 1/n</td>
            <td className="mono-line">
              {fmt(1 / (n + 1), 8)} and {fmt(1 / n, 8)}
            </td>
          </tr>
        </tbody>
      </table>
      <Readout>
        {`Multiplying e by ${n}! makes every term up to 1/${n}! a whole number, and the rest add up to something between 1/${n + 1} and 1/${n}, strictly between 0 and 1. So ${n}!·e is never a whole number. If e were p/q, then q!·e would be a whole number, and taking n = q gives the contradiction.`}
      </Readout>
    </Viz>
  );
}
