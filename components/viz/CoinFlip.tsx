"use client";

import { useState } from "react";
import { Choice, Controls, NumberField, Readout, Viz, gcd } from "./parts";

const PRIMES = ["23", "31", "43", "47", "71", "79", "103", "107"] as const;
type P = (typeof PRIMES)[number];

function powmod(b: number, e: number, m: number) {
  let r = 1;
  let x = ((b % m) + m) % m;
  let k = e;
  while (k > 0) {
    if (k & 1) r = (r * x) % m;
    x = (x * x) % m;
    k >>= 1;
  }
  return r;
}

function inverse(a: number, m: number) {
  let [r0, r1] = [((a % m) + m) % m, m];
  let [s0, s1] = [1, 0];
  while (r1 !== 0) {
    const t = Math.floor(r0 / r1);
    [r0, r1] = [r1, r0 - t * r1];
    [s0, s1] = [s1, s0 - t * s1];
  }
  return ((s0 % m) + m) % m;
}

/** Blum's coin toss: Alice knows n = pq with p, q ≡ 3 (mod 4); Bob sends x² mod n; Alice returns one of the four square roots. */
export function CoinFlip() {
  const [ps, setP] = useState<P>("43");
  const [qs, setQ] = useState<P>("71");
  const [x, setX] = useState(192);
  const [pick, setPick] = useState("2");
  const p = Number(ps);
  const q = Number(qs);
  const same = p === q;
  const n = p * q;
  const xx = ((x % n) + n) % n;
  const a = (xx * xx) % n;
  const rp = powmod(a, (p + 1) / 4, p);
  const rq = powmod(a, (q + 1) / 4, q);
  // CRT: y ≡ u (mod p), y ≡ v (mod q)
  const ip = inverse(p, q);
  const crt = (u: number, v: number) => {
    const t = (((v - u) % q) + q) % q;
    return (u + p * ((t * ip) % q)) % n;
  };
  const roots = [crt(rp, rq), crt(p - rp, rq), crt(rp, q - rq), crt(p - rp, q - rq)]
    .map((r) => r % n)
    .sort((s, t) => s - t);
  const y = roots[Number(pick)];
  const g = gcd(xx, n);
  const trivial = y === xx || y === (n - xx) % n;
  const g1 = gcd(xx + y, n);
  const g2 = gcd(Math.abs(xx - y), n);
  return (
    <Viz label="Blum's coin toss by telephone">
      <Controls>
        <span className="mono-line">Alice&apos;s p</span>
        <Choice label="p" value={ps} options={PRIMES.map((v) => ({ value: v, label: v }))} onChange={setP} />
        <span className="mono-line">Alice&apos;s q</span>
        <Choice label="q" value={qs} options={PRIMES.map((v) => ({ value: v, label: v }))} onChange={setQ} />
        <NumberField label="Bob's secret x" value={x} min={2} max={11000} onChange={setX} />
      </Controls>
      {same ? (
        <Readout>Alice needs two different primes.</Readout>
      ) : g !== 1 ? (
        <Readout>
          gcd(x, n) = {g}, so Bob has stumbled on a factor of n already. Real primes have a hundred digits and this never happens; choose another x.
        </Readout>
      ) : (
        <>
          <p className="mono-line">
            Alice announces n = {p}·{q} = {n}. Bob sends a = {xx}² mod {n} = {a}.
          </p>
          <p className="mono-line">
            mod {p}: a ≡ {a % p}, root ±{a % p}^{(p + 1) / 4} = ±{rp}; mod {q}: a ≡ {a % q}, root ±{a % q}^{(q + 1) / 4} = ±{rq}
          </p>
          <p className="mono-line">Chinese remainder theorem: the four square roots of {a} are {roots.join(", ")}.</p>
          <Controls>
            <span className="mono-line">Alice sends</span>
            <Choice
              label="Alice's root"
              value={pick}
              options={roots.map((r, i) => ({ value: String(i), label: String(r) }))}
              onChange={setPick}
            />
          </Controls>
          <Readout>
            {trivial
              ? `${y} ≡ ${y === xx ? "" : "−"}x (mod ${n}): Bob learns nothing he did not know and cannot factor n. Alice wins the toss.`
              : `${y} ≢ ±x, so gcd(x + y, n) = gcd(${xx + y}, ${n}) = ${g1} and gcd(x − y, n) = gcd(${xx - y}, ${n}) = ${g2}. Bob has factored n and wins the toss.`}
          </Readout>
        </>
      )}
    </Viz>
  );
}
