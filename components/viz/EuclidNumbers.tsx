"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];

function factor(n: number): number[] {
  const out: number[] = [];
  let m = n;
  for (let d = 2; d * d <= m; d += d === 2 ? 1 : 2) {
    while (m % d === 0) {
      out.push(d);
      m /= d;
    }
  }
  if (m > 1) out.push(m);
  return out;
}

/** Euclid's argument made concrete: p₁p₂⋯pₙ + 1 leaves remainder 1 on division by each pᵢ, so its prime factors are new. */
export function EuclidNumbers() {
  const [n, setN] = useState(6);
  const ps = PRIMES.slice(0, n);
  const P = ps.reduce((a, b) => a * b, 1) + 1;
  const f = factor(P);
  const isPrime = f.length === 1;
  return (
    <Viz label="Euclid numbers">
      <Controls>
        <Stepper label="n" value={n} min={1} max={PRIMES.length} onChange={setN} />
      </Controls>
      <p className="mono-line">
        {ps.join("·")} + 1 = {P.toLocaleString("en-IN")}
      </p>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>p</th>
              {ps.map((p) => (
                <th key={p}>{p}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>remainder</th>
              {ps.map((p) => (
                <td key={p}>{P % p}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mono-line">
        = <span className="hot">{f.map((q) => q.toLocaleString("en-IN")).join(" · ")}</span>
      </p>
      <Readout>
        {isPrime
          ? `Every listed prime leaves remainder 1, so none divides ${P.toLocaleString("en-IN")}. Here the number is itself prime, a prime not on the list.`
          : `Every listed prime leaves remainder 1, so none divides it; yet the number is composite. Its prime factors ${f.join(", ")} are all bigger than ${ps[ps.length - 1]}: new primes, which is all Euclid's argument claims.`}
      </Readout>
    </Viz>
  );
}
