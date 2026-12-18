"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz, gcd } from "./parts";

function powmod(a: number, k: number, n: number) {
  let r = BigInt(1) % BigInt(n);
  let b = BigInt(((a % n) + n) % n);
  const m = BigInt(n);
  let e = k;
  while (e > 0) {
    if (e & 1) r = (r * b) % m;
    b = (b * b) % m;
    e = Math.floor(e / 2);
  }
  return Number(r);
}

function isPrime(n: number) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

/** Multiply 1, 2, …, n − 1 by a modulo n: for prime n the products are the same numbers shuffled, which forces a^(n−1) ≡ 1. */
export function FermatShuffle() {
  const [n, setN] = useState(11);
  const [a, setA] = useState(3);
  const g = gcd(a, n);
  const small = n <= 40;
  const multiples = Array.from({ length: n - 1 }, (_, i) => ((i + 1) * a) % n);
  const sorted = [...multiples].sort((x, y) => x - y);
  const isShuffle = sorted.every((v, i) => v === i + 1);
  const test = powmod(a, n - 1, n);
  const prime = isPrime(n);
  let units = 0;
  let liars = 0;
  for (let b = 1; b < n; b++) {
    if (gcd(b, n) !== 1) continue;
    units++;
    if (powmod(b, n - 1, n) === 1) liars++;
  }
  let verdict: string;
  if (prime) verdict = `${n} is prime, so every one of the ${n - 1} bases passes the test, as Fermat's theorem says.`;
  else if (liars === units)
    verdict = `${n} is composite, yet every one of the ${units} bases prime to ${n} passes: ${n} is an absolute pseudoprime (a Carmichael number).`;
  else if (liars > 1)
    verdict = `${n} is composite. Only ${liars} of the ${units} bases prime to ${n} pass the test; any other base proves ${n} composite without finding a factor.`;
  else verdict = `${n} is composite, and only the base 1 passes: any other base exposes it at once.`;
  return (
    <Viz label="Fermat's theorem as a shuffle">
      <Controls>
        <NumberField label="n" value={n} min={3} max={99999} onChange={setN} />
        <NumberField label="a" value={a} min={1} max={99999} onChange={setA} />
      </Controls>
      {small ? (
        <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
          <table>
            <tbody>
              <tr>
                <th>k</th>
                {multiples.map((_, i) => (
                  <td key={i}>{i + 1}</td>
                ))}
              </tr>
              <tr>
                <th>ka mod n</th>
                {multiples.map((v, i) => (
                  <td key={i} className={v === 0 ? "hot" : undefined}>
                    {v}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mono-line">The table of multiples is shown for n up to 40.</p>
      )}
      <p className="mono-line">
        {a}^{n - 1} mod {n} = {test}
      </p>
      <Readout>
        {g !== 1
          ? `gcd(${a}, ${n}) = ${g}, so the multiples of ${a} all share the factor ${g} and cannot reach 1: no power of ${a} is 1 modulo ${n}. `
          : isShuffle
            ? `The multiples ${a}, 2·${a}, …, ${n - 1}·${a} are 1, 2, …, ${n - 1} in a new order. ${prime ? `Multiplying the two rows together gives ${a}^${n - 1}·(${n - 1})! ≡ (${n - 1})!, and cancelling (${n - 1})! leaves ${a}^${n - 1} ≡ 1.` : `But ${n} is composite, so (${n - 1})! is not prime to ${n} and cannot be cancelled.`} `
            : `The multiples are not a rearrangement of 1, …, ${n - 1}. `}
        {verdict}
      </Readout>
    </Viz>
  );
}
