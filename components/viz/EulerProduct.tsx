"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

function primesUpTo(n: number): number[] {
  const sieve = new Array<boolean>(n + 1).fill(true);
  const out: number[] = [];
  for (let i = 2; i <= n; i++) {
    if (!sieve[i]) continue;
    out.push(i);
    for (let j = i * i; j <= n; j += i) sieve[j] = false;
  }
  return out;
}

const PRIMES = primesUpTo(400);

function zeta(s: number): number {
  // Partial sum plus the integral tail estimate N^(1−s)/(s − 1) − N^(−s)/2, accurate for s > 1.
  const N = 2000;
  let sum = 0;
  for (let n = 1; n <= N; n++) sum += Math.pow(n, -s);
  return sum + Math.pow(N, 1 - s) / (s - 1) - Math.pow(N, -s) / 2;
}

/** Apostol 8.27 (Theorem 8.56) and Pugh exercise 3.74: the partial Euler products Pₘ = ∏ over the first m primes of 1/(1 − p⁻ˢ), climbing towards ζ(s). For s close to 1 the climb is slow, and at s = 1 it never stops, which is why there are infinitely many primes. */
export function EulerProduct() {
  const [s10, setS10] = useState(20);
  const [m, setM] = useState(10);
  const s = s10 / 10;
  const z = zeta(s);
  const partial: number[] = [];
  let P = 1;
  for (let k = 0; k < m; k++) {
    P /= 1 - Math.pow(PRIMES[k], -s);
    partial.push(P);
  }
  const top = Math.max(z, P) * 1.1;
  return (
    <Viz label="Euler's product for the zeta function">
      <Controls>
        <Stepper label="exponent s" value={s10} min={11} max={40} onChange={setS10} format={(n) => fmt(n / 10, 1)} />
        <Stepper label="primes used m" value={m} min={1} max={PRIMES.length} step={m < 20 ? 1 : 5} onChange={setM} />
      </Controls>
      <Plot xmin={0} xmax={m + 1} ymin={0.8} ymax={top} width={480} height={300} label={`Partial Euler products over the first ${m} primes for s = ${fmt(s, 1)}, with ζ(s) as a dashed line.`}>
        {(sc) => (
          <>
            <line x1={sc.x(0)} x2={sc.x(m + 1)} y1={sc.y(z)} y2={sc.y(z)} stroke="currentColor" strokeDasharray="5 4" opacity={0.6} />
            <polyline points={partial.map((v, k) => `${sc.x(k + 1)},${sc.y(v)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
            {m <= 60 ? partial.map((v, k) => <circle key={k} cx={sc.x(k + 1)} cy={sc.y(v)} r={3} fill="var(--link)" />) : null}
          </>
        )}
      </Plot>
      <Readout>
        {`Using the primes up to ${PRIMES[m - 1]}, the product is ${fmt(P, 5)}; ζ(${fmt(s, 1)}) ≈ ${fmt(z, 5)}, so the product accounts for every term n⁻ˢ with all prime factors at most ${PRIMES[m - 1]} and misses ${fmt(z - P, 5)}.${s10 === 20 ? " At s = 2 the limit is π²/6 ≈ 1.64493." : ""}`}
      </Readout>
    </Viz>
  );
}
