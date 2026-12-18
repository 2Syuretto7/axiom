"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz, gcd } from "./parts";

function factor(n: number): [number, number][] {
  const out: [number, number][] = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    if (m % p) continue;
    let k = 0;
    while (m % p === 0) {
      m /= p;
      k++;
    }
    out.push([p, k]);
  }
  if (m > 1) out.push([m, 1]);
  return out;
}

/** Compare the largest order of a unit modulo n with φ(n): they agree exactly when n = 2, 4, p^k or 2p^k. */
export function PrimitiveRootCensus() {
  const [n, setN] = useState(50);
  let phi = 0;
  let best = 0;
  let witness = 1;
  for (let a = 1; a < Math.max(n, 2); a++) {
    if (gcd(a, n) !== 1) continue;
    phi++;
    let x = a % n;
    let k = 1;
    while (x !== 1 % n) {
      x = (x * a) % n;
      k++;
    }
    if (k > best) {
      best = k;
      witness = a;
    }
  }
  const f = factor(n);
  const odd = f.filter(([p]) => p > 2);
  const two = f.find(([p]) => p === 2)?.[1] ?? 0;
  let reason: string;
  if (n === 2 || n === 4) reason = `${n} is one of the two exceptional small cases.`;
  else if (odd.length === 1 && two === 0) reason = `${n} = ${odd[0][0]}${odd[0][1] > 1 ? `^${odd[0][1]}` : ""} is a power of an odd prime.`;
  else if (odd.length === 1 && two === 1) reason = `${n} = 2 · ${odd[0][0]}${odd[0][1] > 1 ? `^${odd[0][1]}` : ""} is twice a power of an odd prime.`;
  else if (odd.length === 0) reason = `${n} = 2^${two} with ${two} ≥ 3: every odd a has a^(2^${two - 2}) ≡ 1.`;
  else if (odd.length >= 2) reason = `${n} is divisible by two odd primes, so it splits as mn with m, n > 2 coprime, and every a has a^(φ(n)/2) ≡ 1.`;
  else reason = `${n} = 4m with m > 1 odd (or 2^k · m), so it splits as a product of two coprime factors both greater than 2.`;
  const has = best === phi;
  const list: number[] = [];
  for (let m = 2; m <= 60; m++) {
    const g = factor(m);
    const o = g.filter(([p]) => p > 2);
    const t = g.find(([p]) => p === 2)?.[1] ?? 0;
    if (m === 2 || m === 4 || (o.length === 1 && t <= 1)) list.push(m);
  }
  return (
    <Viz label="which moduli have primitive roots">
      <Controls>
        <NumberField label="n" value={n} min={2} max={5000} onChange={setN} />
      </Controls>
      <p className="mono-line">
        φ({n}) = {phi}; largest order of a unit = {best} (for example a = {witness})
      </p>
      <p className="mono-line">moduli up to 60 with a primitive root: {list.join(", ")}</p>
      <Readout>
        {`${has ? `${n} has a primitive root, for example ${witness}.` : `${n} has no primitive root: no unit reaches order φ(${n}) = ${phi}; the best is ${best}.`} ${reason}`}
      </Readout>
    </Viz>
  );
}
