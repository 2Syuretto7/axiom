"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

const fib: number[] = [0, 1];
for (let i = 2; i <= 60; i++) fib.push(fib[i - 1] + fib[i - 2]);

function euclid(a: number, b: number): string[] {
  const lines: string[] = [];
  let x = Math.max(a, b);
  let y = Math.min(a, b);
  while (y > 0) {
    const q = Math.floor(x / y);
    const r = x - q * y;
    lines.push(`${x} = ${q}·${y} + ${r}`);
    x = y;
    y = r;
  }
  return lines;
}

/** gcd(u_m, u_n) = u_gcd(m, n): Euclid's algorithm on the indices and on the Fibonacci numbers side by side. */
export function FibonacciGcd() {
  const [m, setM] = useState(16);
  const [n, setN] = useState(12);
  const d = gcd(m, n);
  const um = fib[m];
  const un = fib[n];
  const g = gcd(um, un);
  const idx = euclid(m, n);
  const val = euclid(um, un);
  const top = Math.max(m, n);
  const cells = Array.from({ length: top }, (_, i) => i + 1);
  return (
    <Viz label="greatest common divisors of Fibonacci numbers">
      <Controls>
        <Stepper label="m" value={m} min={1} max={45} onChange={setM} />
        <Stepper label="n" value={n} min={1} max={45} onChange={setN} />
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>Euclid on the indices</th>
            <th>Euclid on the Fibonacci numbers</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: Math.max(idx.length, val.length) }, (_, i) => (
            <tr key={i}>
              <td className="mono-line">{idx[i] ?? ""}</td>
              <td className="mono-line">{val[i] ?? ""}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mono-line">
        {cells.map((k) => (
          <span key={k} className={k % d === 0 ? "hot" : undefined} style={{ marginRight: 6 }}>
            u{k}={fib[k]}
            {k % d === 0 ? "*" : ""}
          </span>
        ))}
      </p>
      <Readout>
        {`u${m} = ${um} and u${n} = ${un}. Euclid gives gcd(${m}, ${n}) = ${d} in ${idx.length} step${idx.length === 1 ? "" : "s"}, and gcd(${um}, ${un}) = ${g} in ${val.length} step${val.length === 1 ? "" : "s"}. As Theorem 5 predicts, ${g} = u${d}. The starred terms are the u_k with ${d} | k${fib[d] > 1 ? `, and these are exactly the Fibonacci numbers divisible by u${d} = ${fib[d]}` : ""}.`}
      </Readout>
    </Viz>
  );
}
