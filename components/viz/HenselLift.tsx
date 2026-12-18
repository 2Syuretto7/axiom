"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const PRIMES = [3, 5, 7, 11, 13, 17, 19, 23];

function modp(x: bigint, m: bigint) {
  return ((x % m) + m) % m;
}

/** Lift a square root of a modulo p to p², p³, …: from x² = a + bp^k solve 2xy ≡ −b (mod p) and replace x by x + yp^k. */
export function HenselLift() {
  const [i, setI] = useState(2);
  const [a, setA] = useState(23);
  const [K, setK] = useState(4);
  const p = PRIMES[i];
  const P = BigInt(p);
  const A = BigInt(a);
  let x0 = -1;
  for (let x = 1; x < p; x++) if ((x * x - a) % p === 0) {
    x0 = x;
    break;
  }
  const rows: { k: number; x: string; b: string; y: number }[] = [];
  if (x0 > 0 && a % p !== 0) {
    let x = BigInt(x0);
    let pk = P;
    for (let k = 1; k < K; k++) {
      const b = (x * x - A) / pk;
      let y = 0;
      for (let t = 0; t < p; t++) if (modp(BigInt(2) * x * BigInt(t) + b, P) === BigInt(0)) {
        y = t;
        break;
      }
      rows.push({ k, x: x.toString(), b: b.toString(), y });
      x = modp(x + BigInt(y) * pk, pk * P);
      pk *= P;
    }
    rows.push({ k: K, x: x.toString(), b: "", y: -1 });
  }
  return (
    <Viz label="lifting a square root to higher powers">
      <Controls>
        <Stepper label="p" value={i} min={0} max={PRIMES.length - 1} onChange={setI} format={(v) => String(PRIMES[v])} />
        <Stepper label="a" value={a} min={1} max={200} onChange={setA} />
        <Stepper label="up to k" value={K} min={1} max={8} onChange={setK} />
      </Controls>
      {rows.length ? (
        <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>k</th>
                <th>x with x² ≡ a (mod p^k)</th>
                <th>b = (x² − a)/p^k</th>
                <th>y: 2xy ≡ −b (mod p)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.k} className={r.k === K ? "hot" : undefined}>
                  <td>{r.k}</td>
                  <td>{r.x}</td>
                  <td>{r.b}</td>
                  <td>{r.y >= 0 ? r.y : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <Readout>
        {a % p === 0
          ? `${p} divides ${a}; the lifting argument needs gcd(a, p) = 1.`
          : x0 < 0
            ? `${a} is not a square modulo ${p}, so it is not a square modulo any power of ${p}.`
            : `Start from x = ${x0}, a square root of ${a} modulo ${p}. At each step x² = a + b·p^k, and x + y·p^k squares to a + (b + 2xy)p^k + y²p^(2k), which is ≡ a modulo p^(k+1) once 2xy ≡ −b (mod p). Since p is odd and p ∤ x, y always exists. Result: ${rows[rows.length - 1].x}² ≡ ${a} (mod ${p}^${K}).`}
      </Readout>
    </Viz>
  );
}
