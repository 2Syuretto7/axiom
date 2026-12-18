"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const PRIMES = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];

function powmod(a: number, k: number, p: number) {
  let r = 1;
  let b = a % p;
  let e = k;
  while (e > 0) {
    if (e & 1) r = (r * b) % p;
    b = (b * b) % p;
    e >>= 1;
  }
  return r;
}

/** Square 1, …, p − 1 modulo p: x and p − x give the same square, so exactly half the residues are squares, and they are the a with a^((p−1)/2) ≡ 1. */
export function ResidueSquares() {
  const [i, setI] = useState(4);
  const [a, setA] = useState(3);
  const p = PRIMES[i];
  const A = ((a - 1) % (p - 1)) + 1;
  const half = (p - 1) / 2;
  const squares = Array.from({ length: half }, (_, k) => ((k + 1) * (k + 1)) % p);
  const residues = new Set(squares);
  const e = powmod(A, half, p);
  const roots = Array.from({ length: p - 1 }, (_, k) => k + 1).filter((x) => (x * x) % p === A);
  return (
    <Viz label="quadratic residues and Euler's criterion">
      <Controls>
        <Stepper label="p" value={i} min={0} max={PRIMES.length - 1} onChange={setI} format={(v) => String(PRIMES[v])} />
        <Stepper label="a" value={A} min={1} max={p - 1} onChange={setA} />
      </Controls>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <tbody>
            <tr>
              <th>x, p − x</th>
              {squares.map((_, k) => (
                <td key={k}>
                  {k + 1}, {p - k - 1}
                </td>
              ))}
            </tr>
            <tr>
              <th>x² mod p</th>
              {squares.map((s, k) => (
                <td key={k} className={s === A ? "hot" : undefined}>
                  {s}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mono-line">
        residues: {[...residues].sort((u, v) => u - v).join(", ")}
      </p>
      <p className="mono-line">
        nonresidues: {Array.from({ length: p - 1 }, (_, k) => k + 1).filter((v) => !residues.has(v)).join(", ")}
      </p>
      <p className="mono-line">
        {A}^{half} mod {p} = {e === p - 1 ? `${e} ≡ −1` : e}
      </p>
      <Readout>
        {residues.has(A)
          ? `${A} is a quadratic residue of ${p}: x² ≡ ${A} has the two solutions ${roots.join(" and ")}, and Euler's criterion gives ${A}^${half} ≡ 1.`
          : `${A} is a nonresidue of ${p}: it is not in the row of squares, and Euler's criterion gives ${A}^${half} ≡ −1.`}{" "}
        {`The ${p - 1} nonzero residues pair off as x and p − x with equal squares, so exactly ${half} of them are squares.`}
      </Readout>
    </Viz>
  );
}
