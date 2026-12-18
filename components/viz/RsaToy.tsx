"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Stepper, Viz, gcd } from "./parts";

const PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];

function powmod(a: number, e: number, n: number) {
  let r = BigInt(1);
  let b = BigInt(a % n);
  const m = BigInt(n);
  let k = e;
  while (k > 0) {
    if (k % 2 === 1) r = (r * b) % m;
    b = (b * b) % m;
    k = Math.floor(k / 2);
  }
  return Number(r);
}

function inverse(k: number, m: number) {
  let [r0, r1, s0, s1] = [m, k % m, 0, 1];
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
  }
  return ((s0 % m) + m) % m;
}

/** RSA with toy primes: publish (n, k), encrypt M as M^k mod n, decrypt with j = k⁻¹ mod φ(n), which needs the factors of n. */
export function RsaToy() {
  const [pi, setPi] = useState(5);
  const [qi, setQi] = useState(11);
  const p = PRIMES[pi];
  const q = PRIMES[qi === pi ? (qi + 1) % PRIMES.length : qi];
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  const ks = Array.from({ length: Math.min(phi, 400) }, (_, i) => i + 3).filter((k) => k < phi && gcd(k, phi) === 1);
  const [ki, setKi] = useState(17);
  const k = ks[Math.min(ki, ks.length - 1)];
  const j = inverse(k, phi);
  const [m, setM] = useState(131);
  const M = Math.min(m, n - 1);
  const c = powmod(M, k, n);
  const back = powmod(c, j, n);
  return (
    <Viz label="RSA with small primes">
      <Controls>
        <Stepper label="p" value={pi} min={0} max={PRIMES.length - 1} onChange={setPi} format={(v) => String(PRIMES[v])} />
        <Stepper label="q" value={qi} min={0} max={PRIMES.length - 1} onChange={setQi} format={(v) => String(PRIMES[v === pi ? (v + 1) % PRIMES.length : v])} />
        <Stepper label="k" value={Math.min(ki, ks.length - 1)} min={0} max={ks.length - 1} onChange={setKi} format={(v) => String(ks[Math.min(v, ks.length - 1)])} />
        <NumberField label="M" value={M} min={0} max={n - 1} onChange={setM} />
      </Controls>
      <p className="mono-line">public key: n = {n}, k = {k}</p>
      <p className="mono-line">
        secret: p = {p}, q = {q}, φ(n) = {phi}, j = {j} (k·j = {k * j} = {Math.floor((k * j) / phi)}·{phi} + 1)
      </p>
      <p className="mono-line">
        encrypt: {M}^{k} mod {n} = {c}
      </p>
      <p className="mono-line">
        decrypt: {c}^{j} mod {n} = {back}
      </p>
      <Readout>
        {`Anyone can encrypt with (${n}, ${k}). Decrypting needs j = ${j}, the inverse of k modulo φ(n) = ${phi}, and computing φ(n) from n amounts to factoring n = ${p}·${q}. Since kj = 1 + tφ(n), Euler's theorem gives (M^k)^j = M·(M^φ(n))^t ≡ M, so the message ${back} comes back.`}
      </Readout>
    </Viz>
  );
}
