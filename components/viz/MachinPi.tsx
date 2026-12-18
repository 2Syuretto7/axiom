"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

function arctanSum(x: number, n: number): number {
  let s = 0;
  for (let k = 0; k < n; k++) s += ((k % 2 ? -1 : 1) * Math.pow(x, 2 * k + 1)) / (2 * k + 1);
  return s;
}
const digits = (err: number) => (err === 0 ? 15 : Math.max(0, Math.floor(-Math.log10(err))));

/** Taylor polynomials of arctan with the remainder bound |x|^(2n+1)/(2n+1): slow at x = 1, fast in Machin's formula π/4 = 4 arctan(1/5) − arctan(1/239). */
export function MachinPi() {
  const [n, setN] = useState(3);
  const leib = 4 * arctanSum(1, n);
  const machin = 4 * (4 * arctanSum(1 / 5, n) - arctanSum(1 / 239, n));
  const bound = 4 * (4 * Math.pow(1 / 5, 2 * n + 1) / (2 * n + 1) + Math.pow(1 / 239, 2 * n + 1) / (2 * n + 1));
  return (
    <Viz label="Computing π with Taylor polynomials of arctan">
      <Controls>
        <Stepper label="terms n" value={n} min={1} max={10} onChange={setN} />
      </Controls>
      <table className="viz-table">
        <thead>
          <tr>
            <th>formula</th>
            <th>value with {n} terms</th>
            <th>error</th>
            <th>correct decimals</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>4 arctan 1</td>
            <td className="mono-line">{leib.toFixed(12)}</td>
            <td>{Math.abs(leib - Math.PI).toExponential(2)}</td>
            <td>{digits(Math.abs(leib - Math.PI))}</td>
          </tr>
          <tr className="hot">
            <td>16 arctan(1/5) − 4 arctan(1/239)</td>
            <td className="mono-line">{machin.toFixed(12)}</td>
            <td>{Math.abs(machin - Math.PI).toExponential(2)}</td>
            <td>{digits(Math.abs(machin - Math.PI))}</td>
          </tr>
        </tbody>
      </table>
      <p className="mono-line">Machin remainder bound 16(1/5)^{2 * n + 1}/{2 * n + 1} + 4(1/239)^{2 * n + 1}/{2 * n + 1} = {bound.toExponential(2)}</p>
      <Readout>
        {`The remainder for arctan x after n terms is at most |x|^(2n+1)/(2n+1). At x = 1 that is 1/(2n+1): ${n} terms give about ${digits(1 / (2 * n + 1))} correct decimals, and a million terms only about six. At x = 1/5 each term gains a factor of 25, so Machin's formula gains about 1.4 decimals per term; Machin used it in 1706 to find 100 decimals of π by hand.`}
      </Readout>
    </Viz>
  );
}
