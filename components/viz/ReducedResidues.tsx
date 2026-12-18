"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

/** Euler's proof: multiplying the reduced residues r₁, …, r_φ(n) by a (prime to n) permutes them, so a^φ(n) ≡ 1. */
export function ReducedResidues() {
  const [n, setN] = useState(9);
  const [a, setA] = useState(5);
  const g = gcd(a, n);
  const units = Array.from({ length: n }, (_, i) => i).filter((v) => v > 0 && gcd(v, n) === 1);
  const images = units.map((r) => (a * r) % n);
  const k = units.length;
  let p = 1;
  for (let i = 0; i < k; i++) p = (p * a) % n;
  let prod = 1;
  for (const r of units) prod = (prod * r) % n;
  return (
    <Viz label="Euler's theorem as a shuffle">
      <Controls>
        <Stepper label="n" value={n} min={2} max={40} onChange={setN} />
        <Stepper label="a" value={a} min={1} max={60} onChange={setA} />
      </Controls>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <tbody>
            <tr>
              <th>r</th>
              {units.map((r) => (
                <td key={r}>{r}</td>
              ))}
            </tr>
            <tr>
              <th>ar mod n</th>
              {images.map((v, i) => (
                <td key={i} className={gcd(v, n) !== 1 ? "hot" : undefined}>
                  {v}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mono-line">
        φ({n}) = {k}, {a}^{k} mod {n} = {p}
      </p>
      <Readout>
        {g === 1
          ? `The second row is the first in a new order. Multiplying each row out gives a^${k} · P ≡ P (mod ${n}), where P = product of the reduced residues ≡ ${prod}; P is prime to ${n}, so it cancels and ${a}^${k} ≡ 1 (mod ${n}).`
          : `gcd(${a}, ${n}) = ${g}: the products ar are no longer prime to ${n} (highlighted), the rows are not rearrangements of each other, and indeed ${a}^${k} ≢ 1 (mod ${n}).`}
      </Readout>
    </Viz>
  );
}
