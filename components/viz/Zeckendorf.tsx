"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";

const fib: number[] = [0, 1, 1];
while (fib.length < 45) fib.push(fib[fib.length - 1] + fib[fib.length - 2]);

/** Greedy Zeckendorf representation: N as a sum of non-consecutive Fibonacci numbers u_k with k ≥ 2. */
export function Zeckendorf() {
  const [n0, setN] = useState(50);
  const N = Math.min(Math.max(n0, 1), 1000000);
  let top = 2;
  while (fib[top + 1] <= N) top++;
  const used: number[] = [];
  const trace: string[] = [];
  let rest = N;
  for (let k = top; k >= 2 && rest > 0; k--) {
    if (fib[k] <= rest) {
      trace.push(`${rest} − u${k} = ${rest} − ${fib[k]} = ${rest - fib[k]}`);
      rest -= fib[k];
      used.push(k);
    }
  }
  const ks = Array.from({ length: top - 1 }, (_, i) => top - i);
  const code = ks.map((k) => (used.includes(k) ? "1" : "0")).join("");
  return (
    <Viz label="Zeckendorf representation">
      <Controls>
        <NumberField label="N" value={N} min={1} max={1000000} onChange={setN} />
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            {ks.map((k) => (
              <th key={k}>u{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {ks.map((k) => (
              <td key={k} className={used.includes(k) ? "hot" : undefined}>
                {fib[k]}
              </td>
            ))}
          </tr>
          <tr>
            {ks.map((k) => (
              <td key={k}>{used.includes(k) ? "1" : "0"}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="mono-line">{trace.join(";  ")}</p>
      <Readout>
        {`${N} = ${used.map((k) => fib[k]).join(" + ")} = ${used.map((k) => `u${k}`).join(" + ")}. The greedy rule takes the largest Fibonacci number that fits, u${top} = ${fib[top]} ≤ ${N} < u${top + 1} = ${fib[top + 1]}, and the remainder is then less than u${top - 1}, so the next term skips an index. The code ${code} never has two 1s in a row.`}
      </Readout>
    </Viz>
  );
}
