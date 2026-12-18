"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

const PRIMES = [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];

function order(a: number, p: number) {
  let x = a % p;
  let k = 1;
  while (x !== 1) {
    x = (x * a) % p;
    k++;
  }
  return k;
}

/** Indices: with a primitive root r of p, ind a is the exponent with r^ind a ≡ a. Solving x^k ≡ a becomes k·ind x ≡ ind a (mod p − 1). */
export function IndexTable() {
  const [pi, setPi] = useState(3);
  const p = PRIMES[pi];
  const roots = Array.from({ length: p - 1 }, (_, i) => i + 1).filter((a) => order(a, p) === p - 1);
  const [ri, setRi] = useState(0);
  const r = roots[Math.min(ri, roots.length - 1)];
  const [k, setK] = useState(3);
  const [a, setA] = useState(5);
  const ind = new Array<number>(p).fill(0);
  let x = 1;
  for (let e = 1; e <= p - 1; e++) {
    x = (x * r) % p;
    ind[x] = e;
  }
  const A = ((a - 1) % (p - 1)) + 1;
  const d = gcd(k, p - 1);
  const sols: number[] = [];
  for (let y = 1; y < p; y++) {
    let v = 1;
    for (let j = 0; j < k; j++) v = (v * y) % p;
    if (v === A) sols.push(y);
  }
  return (
    <Viz label="a table of indices">
      <Controls>
        <Stepper label="p" value={pi} min={0} max={PRIMES.length - 1} onChange={(v) => { setPi(v); setRi(0); }} format={(v) => String(PRIMES[v])} />
        <Stepper label="r" value={Math.min(ri, roots.length - 1)} min={0} max={roots.length - 1} onChange={setRi} format={(v) => String(roots[Math.min(v, roots.length - 1)])} />
        <Stepper label="k" value={k} min={1} max={12} onChange={setK} />
        <Stepper label="a" value={A} min={1} max={p - 1} onChange={setA} />
      </Controls>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <tbody>
            <tr>
              <th>a</th>
              {Array.from({ length: p - 1 }, (_, i) => (
                <td key={i} className={i + 1 === A ? "hot" : undefined}>
                  {i + 1}
                </td>
              ))}
            </tr>
            <tr>
              <th>ind a</th>
              {Array.from({ length: p - 1 }, (_, i) => (
                <td key={i} className={sols.includes(i + 1) ? "hot" : undefined}>
                  {ind[i + 1]}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mono-line">
        x^{k} ≡ {A} (mod {p}) ⟺ {k}·ind x ≡ {ind[A]} (mod {p - 1}), d = gcd({k}, {p - 1}) = {d}
      </p>
      <Readout>
        {ind[A] % d === 0
          ? `${d} divides ind ${A} = ${ind[A]}, so there are exactly ${d} solutions: ind x ∈ {${sols.map((s) => ind[s]).sort((u, v) => u - v).join(", ")}}, that is x ≡ ${sols.join(", ")} (mod ${p}) (highlighted in the index row).`
          : `d = ${d} does not divide ind ${A} = ${ind[A]}, so x^${k} ≡ ${A} (mod ${p}) has no solution. Equivalently ${A}^(${p - 1}/${d}) ≢ 1 (mod ${p}).`}
      </Readout>
    </Viz>
  );
}
