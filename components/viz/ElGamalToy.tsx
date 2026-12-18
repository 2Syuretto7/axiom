"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const PRIMES = [23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113];

function powmod(a: number, e: number, n: number) {
  let r = 1;
  let b = a % n;
  let k = e;
  while (k > 0) {
    if (k % 2 === 1) r = (r * b) % n;
    b = (b * b) % n;
    k = Math.floor(k / 2);
  }
  return r;
}

function primitiveRoot(p: number) {
  const fs: number[] = [];
  let m = p - 1;
  for (let f = 2; f * f <= m; f++)
    if (m % f === 0) {
      fs.push(f);
      while (m % f === 0) m /= f;
    }
  if (m > 1) fs.push(m);
  for (let g = 2; g < p; g++) if (fs.every((f) => powmod(g, (p - 1) / f, p) !== 1)) return g;
  return 1;
}

/** ElGamal: the public key is (p, r, a = r^k); a block B is sent as (r^j, B·a^j); the owner divides by (r^j)^k. */
export function ElGamalToy() {
  const [pi, setPi] = useState(5);
  const p = PRIMES[pi];
  const r = primitiveRoot(p);
  const [k0, setK] = useState(15);
  const [j0, setJ] = useState(23);
  const [b0, setB] = useState(18);
  const k = Math.min(Math.max(k0, 2), p - 2);
  const j = Math.min(Math.max(j0, 2), p - 2);
  const B = Math.min(b0, p - 1);
  const a = powmod(r, k, p);
  const c1 = powmod(r, j, p);
  const mask = powmod(a, j, p);
  const c2 = (B * mask) % p;
  const unmask = powmod(c1, p - 1 - k, p);
  const back = (c2 * unmask) % p;
  return (
    <Viz label="the ElGamal cryptosystem">
      <Controls>
        <Stepper label="p" value={pi} min={0} max={PRIMES.length - 1} onChange={setPi} format={(v) => String(PRIMES[v])} />
        <Stepper label="secret k" value={k} min={2} max={p - 2} onChange={setK} />
        <Stepper label="random j" value={j} min={2} max={p - 2} onChange={setJ} />
        <Stepper label="block B" value={B} min={1} max={p - 1} onChange={setB} />
      </Controls>
      <p className="mono-line">
        public key: p = {p}, r = {r} (least primitive root), a = {r}^{k} mod {p} = {a}
      </p>
      <p className="mono-line">
        sender: C₁ = {r}^{j} = {c1}, C₂ = B·a^{j} = {B}·{mask} = {c2} (mod {p})
      </p>
      <p className="mono-line">
        owner: C₁^(p−1−k) = {c1}^{p - 1 - k} = {unmask}, and {c2}·{unmask} mod {p} = {back}
      </p>
      <Readout>
        {`The pair (${c1}, ${c2}) hides B = ${B} behind the mask a^j = r^(kj) = ${mask}. The owner knows k and computes the same mask as C₁^k, then divides it out: C₁^(p−1−k) ≡ (r^(kj))^(−1) by Fermat. An eavesdropper sees r, a = r^k and r^j, and to find the mask would in effect have to solve a discrete logarithm.`}
      </Readout>
    </Viz>
  );
}
