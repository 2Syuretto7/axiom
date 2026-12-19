"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const BITS = 4;

/** Rosen 12.3: adding two binary numbers with a half adder and a chain of full adders, the carry rippling from right to left. */
export function AdderCircuit() {
  const [x, setX] = useState(11);
  const [y, setY] = useState(6);
  const [stage, setStage] = useState(BITS);
  const xb = Array.from({ length: BITS }, (_, i) => (x >> i) & 1);
  const yb = Array.from({ length: BITS }, (_, i) => (y >> i) & 1);
  const carryIn: number[] = [];
  const sum: number[] = [];
  const carryOut: number[] = [];
  let c = 0;
  for (let i = 0; i < BITS; i++) {
    carryIn.push(c);
    sum.push(xb[i] ^ yb[i] ^ c);
    c = (xb[i] & yb[i]) | (xb[i] & c) | (yb[i] & c);
    carryOut.push(c);
  }
  const done = Math.min(stage, BITS);
  const shown = (i: number) => i < done;
  const result = sum.reduce((s, b, i) => s + b * 2 ** i, 0) + carryOut[BITS - 1] * 2 ** BITS;
  const flip = (v: number, i: number) => v ^ (1 << i);
  const cols = Array.from({ length: BITS }, (_, k) => BITS - 1 - k);
  return (
    <Viz label="A ripple-carry adder">
      <Controls>
        <Stepper label="adders evaluated" value={done} min={0} max={BITS} onChange={setStage} />
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th></th>
            <th>carry out</th>
            {cols.map((i) => (
              <th key={i}>bit {i}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>x</td>
            <td></td>
            {cols.map((i) => (
              <td key={i}>
                <button type="button" className="viz-button" onClick={() => setX(flip(x, i))} aria-label={`flip bit ${i} of x`}>
                  {xb[i]}
                </button>
              </td>
            ))}
          </tr>
          <tr>
            <td>y</td>
            <td></td>
            {cols.map((i) => (
              <td key={i}>
                <button type="button" className="viz-button" onClick={() => setY(flip(y, i))} aria-label={`flip bit ${i} of y`}>
                  {yb[i]}
                </button>
              </td>
            ))}
          </tr>
          <tr>
            <td>carry in</td>
            <td></td>
            {cols.map((i) => (
              <td key={i}>{shown(i) ? carryIn[i] : "?"}</td>
            ))}
          </tr>
          <tr>
            <td>sum</td>
            <td className={done === BITS && carryOut[BITS - 1] ? "hot" : undefined}>{done === BITS ? carryOut[BITS - 1] : "?"}</td>
            {cols.map((i) => (
              <td key={i} className={shown(i) ? "hot" : undefined}>
                {shown(i) ? sum[i] : "?"}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        {x} + {y}: {done === 0 ? "click bits to change the numbers, and step the adders one at a time." : done < BITS ? `bit ${done - 1}: s = x ⊕ y ⊕ c = ${sum[done - 1]}, and the carry passed left is xy + xc + yc = ${carryOut[done - 1]}.` : `the result is ${sum.map((b) => b).reverse().join("")} with final carry ${carryOut[BITS - 1]}, that is ${result}, and ${x} + ${y} = ${x + y}.`} Bit 0 has no carry in, so a half adder suffices there; the other bits need full adders.
      </Readout>
    </Viz>
  );
}
