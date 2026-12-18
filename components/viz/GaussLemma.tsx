"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const PRIMES = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];

/** Gauss's lemma: reduce a, 2a, …, ((p−1)/2)a modulo p and count the remainders above p/2; (a/p) = (−1)^n. */
export function GaussLemma() {
  const [i, setI] = useState(4);
  const [a, setA] = useState(5);
  const p = PRIMES[i];
  const A = ((a - 1) % (p - 1)) + 1;
  const half = (p - 1) / 2;
  const rows = Array.from({ length: half }, (_, k) => {
    const v = ((k + 1) * A) % p;
    return { k: k + 1, v, big: v > p / 2 };
  });
  const n = rows.filter((r) => r.big).length;
  const folded = rows.map((r) => (r.big ? p - r.v : r.v)).sort((u, v) => u - v);
  const isRes = Array.from({ length: half }, (_, k) => ((k + 1) * (k + 1)) % p).includes(A);
  return (
    <Viz label="Gauss's lemma">
      <Controls>
        <Stepper label="p" value={i} min={0} max={PRIMES.length - 1} onChange={setI} format={(v) => String(PRIMES[v])} />
        <Stepper label="a" value={A} min={1} max={p - 1} onChange={setA} />
      </Controls>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <tbody>
            <tr>
              <th>k</th>
              {rows.map((r) => (
                <td key={r.k}>{r.k}</td>
              ))}
            </tr>
            <tr>
              <th>ka mod p</th>
              {rows.map((r) => (
                <td key={r.k} className={r.big ? "hot" : undefined}>
                  {r.v}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mono-line">
        folded (p − s for the highlighted s): {folded.join(", ")}
      </p>
      <Readout>
        {`${n} of the ${half} remainders exceed ${p}/2 (highlighted). Replacing each such s by ${p} − s gives exactly 1, 2, …, ${half}, so multiplying out gives a^${half} ≡ (−1)^${n}. Hence (${A}/${p}) = (−1)^${n} = ${n % 2 === 0 ? "+1" : "−1"}, and indeed ${A} is ${isRes ? "" : "not "}a square modulo ${p}.`}
      </Readout>
    </Viz>
  );
}
