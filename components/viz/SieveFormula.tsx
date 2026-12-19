"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const PRIMES = [2, 3, 5, 7, 11, 13];

/** Rosen 8.6: counting the integers up to N divisible by none of the first k primes, by inclusion and exclusion. */
export function SieveFormula() {
  const [N, setN] = useState(100);
  const [k, setK] = useState(4);
  const ps = PRIMES.slice(0, k);
  const bySize: { terms: string[]; sum: number }[] = Array.from({ length: k + 1 }, () => ({ terms: [], sum: 0 }));
  for (let mask = 1; mask < 1 << k; mask++) {
    let d = 1;
    let size = 0;
    for (let i = 0; i < k; i++)
      if (mask & (1 << i)) {
        d *= ps[i];
        size++;
      }
    const q = Math.floor(N / d);
    bySize[size].terms.push(`${q}`);
    bySize[size].sum += q;
  }
  let formula = N;
  for (let j = 1; j <= k; j++) formula += (j % 2 === 1 ? -1 : 1) * bySize[j].sum;
  let direct = 0;
  for (let n = 1; n <= N; n++) if (ps.every((p) => n % p !== 0)) direct++;
  const largest = ps[ps.length - 1];
  const nextPrime = [3, 5, 7, 11, 13, 17][k - 1];
  const sieveComplete = nextPrime * nextPrime > N;
  return (
    <Viz label="The sieve formula">
      <Controls>
        <Stepper label="N" value={N} min={10} max={300} step={10} onChange={setN} />
        <Stepper label="primes" value={k} min={1} max={6} onChange={setK} />
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>primes at a time</th>
            <th>sign</th>
            <th>terms ⌊N/d⌋</th>
            <th>sum</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>0</td>
            <td>+</td>
            <td>{N}</td>
            <td>{N}</td>
          </tr>
          {bySize.slice(1).map((row, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>{(i + 1) % 2 === 1 ? "−" : "+"}</td>
              <td>{row.terms.join(", ")}</td>
              <td>{row.sum}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`Integers from 1 to ${N} divisible by none of ${ps.join(", ")}: ${formula} by the formula, ${direct} by direct count. ${
          sieveComplete
            ? `Every composite number up to ${N} has a prime factor at most √${N}, and all such primes are included, so the survivors are 1 and the primes above ${largest}: there are ${k} + ${formula} − 1 = ${k + formula - 1} primes up to ${N}.`
            : `Some composite numbers up to ${N} have no prime factor among these, so add more primes to count the primes up to ${N}.`
        }`}
      </Readout>
    </Viz>
  );
}
