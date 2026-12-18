"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz, gcd } from "./parts";

function powmod(a: number, k: number, n: number) {
  let r = BigInt(1);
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

/** Evaluate the Jacobi symbol (a/n) without factoring: reduce, pull out factors 2, flip by reciprocity, repeat. */
export function JacobiSteps() {
  const [a, setA] = useState(105);
  const [n0, setN] = useState(317);
  const n = n0 % 2 === 0 ? n0 + 1 : n0;
  const steps: string[] = [];
  let sign = 1;
  let x = ((a % n) + n) % n;
  let m = n;
  const show = () => `${sign < 0 ? "−" : ""}(${x}/${m})`;
  steps.push(`(${a}/${n})`);
  if (x !== a) steps.push(`${show()}   reduce ${a} mod ${n}`);
  let value = 0;
  if (gcd(a, n) !== 1) value = 0;
  else {
    while (x !== 0 && m !== 1) {
      let twos = 0;
      while (x % 2 === 0) {
        x /= 2;
        twos++;
      }
      if (twos) {
        const r = m % 8;
        const flip = (twos % 2 === 1) && (r === 3 || r === 5);
        if (flip) sign = -sign;
        steps.push(`${show()}   remove 2^${twos}; (2/${m}) = ${r === 1 || r === 7 ? "+1" : "−1"} as ${m} ≡ ${r} (mod 8)`);
      }
      if (x === 1) break;
      const f = x % 4 === 3 && m % 4 === 3;
      if (f) sign = -sign;
      const t = x;
      x = m % t;
      m = t;
      steps.push(`${show()}   reciprocity${f ? " with a sign change (both ≡ 3 mod 4)" : ""}, then reduce`);
    }
    value = m === 1 || x === 1 ? sign : 0;
  }
  const euler = powmod(a, (n - 1) / 2, n);
  const eulerVal = euler === 1 ? 1 : euler === n - 1 ? -1 : null;
  return (
    <Viz label="computing a Jacobi symbol">
      <Controls>
        <NumberField label="a" value={a} min={1} max={9999999} onChange={setA} />
        <NumberField label="n (odd)" value={n0} min={3} max={9999999} onChange={setN} />
      </Controls>
      {steps.map((s, k) => (
        <p key={k} className="mono-line">
          {k ? "= " : ""}
          {s}
        </p>
      ))}
      <p className="mono-line">= {value > 0 ? "+1" : value < 0 ? "−1" : "0"}</p>
      <Readout>
        {gcd(a, n) !== 1
          ? `gcd(${a}, ${n}) = ${gcd(a, n)} > 1, so the symbol is 0.`
          : `(${a}/${n}) = ${value > 0 ? "+1" : "−1"}, found without factoring ${n}. Euler's criterion gives ${a}^((n−1)/2) ≡ ${eulerVal === null ? euler : eulerVal > 0 ? "+1" : "−1"} (mod ${n}). ${eulerVal === value ? `They agree. For a prime n they always do, so agreement is evidence (not proof) that ${n} is prime.` : `They disagree, which proves ${n} is composite: this is the Solovay–Strassen test.`}`}
      </Readout>
    </Viz>
  );
}
