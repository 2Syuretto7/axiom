"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Stepper, Viz } from "./parts";

function isqrt(n: number) {
  let r = Math.floor(Math.sqrt(n));
  while (r * r > n) r--;
  while ((r + 1) * (r + 1) <= n) r++;
  return r;
}

/** Fermat's method: step k up from √n until k² − n is a perfect square y², then n = (k − y)(k + y). */
export function FermatSquares() {
  const [n, setN] = useState(119143);
  const [steps, setSteps] = useState(1);
  const odd = n % 2 === 1;
  const start = isqrt(n) * isqrt(n) === n ? isqrt(n) : isqrt(n) + 1;
  const rows: { k: number; d: number; y: number | null }[] = [];
  let found: { k: number; y: number } | null = null;
  for (let i = 0; i < steps && odd; i++) {
    const k = start + i;
    const d = k * k - n;
    const y = isqrt(d);
    const sq = y * y === d ? y : null;
    rows.push({ k, d, y: sq });
    if (sq !== null) {
      found = { k, y: sq };
      break;
    }
  }
  const last = rows.slice(-12);
  return (
    <Viz label="Fermat's factorization method">
      <Controls>
        <NumberField label="n" value={n} min={3} max={99999999} onChange={(v) => { setN(v); setSteps(1); }} />
        <Stepper label="Steps" value={steps} min={1} max={2000} onChange={setSteps} />
      </Controls>
      {odd ? (
        <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>k</th>
                <th>k² − n</th>
                <th>square?</th>
              </tr>
            </thead>
            <tbody>
              {last.map((r) => (
                <tr key={r.k} className={r.y !== null ? "hot" : undefined}>
                  <td>{r.k}</td>
                  <td>{r.d}</td>
                  <td>{r.y !== null ? `${r.y}²` : "no"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <Readout>
        {!odd
          ? `${n} is even. Remove the factors 2 first: Fermat's method is for odd n.`
          : found
            ? `${found.k}² − ${n} = ${found.y}², so ${n} = ${found.k}² − ${found.y}² = (${found.k} − ${found.y})(${found.k} + ${found.y}) = ${found.k - found.y} · ${found.k + found.y}.${found.k - found.y === 1 ? ` The factorization is trivial, so ${n} is prime: the search had to run all the way to k = (n + 1)/2.` : ""} It took ${rows.length} step${rows.length === 1 ? "" : "s"} from k = ${start}, the first integer at least √${n}.`
            : `Start at k = ${start}, the first integer at least √${n}, and step up until k² − n is a square. ${rows.length} step${rows.length === 1 ? "" : "s"} so far without success: raise Steps. The method is fast when n has two factors close to √n.`}
      </Readout>
    </Viz>
  );
}
