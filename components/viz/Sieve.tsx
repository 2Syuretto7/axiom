"use client";

import { useState } from "react";
import { Readout } from "./parts";

const N = 100;

function sieveAfter(steps: number) {
  const crossed = new Set<number>();
  const primes: number[] = [];
  for (let p = 2; p <= N && primes.length < steps; p++) {
    if (crossed.has(p)) continue;
    primes.push(p);
    for (let q = p * p; q <= N; q += p) crossed.add(q);
  }
  return { crossed, primes };
}

export function Sieve() {
  const [steps, setSteps] = useState(0);
  const { crossed, primes } = sieveAfter(steps);
  const last = primes[primes.length - 1];
  const done = last !== undefined && last * last > N;
  const numbers = Array.from({ length: N - 1 }, (_, i) => i + 2);

  return (
    <figure className="viz">
      <p className="eyebrow">Try it</p>
      <div className="sieve" role="img" aria-label={`The numbers 2 to 100; ${primes.length} primes circled so far`}>
        {numbers.map((n) => {
          const prime = primes.includes(n) || (done && !crossed.has(n));
          return (
            <span key={n} className={`sieve-cell${crossed.has(n) ? " out" : ""}${prime ? " prime" : ""}${n === last ? " now" : ""}`}>
              {n}
            </span>
          );
        })}
      </div>
      <div className="viz-controls">
        <button type="button" className="button button-primary button-small" disabled={done} onClick={() => setSteps(steps + 1)}>
          Next prime
        </button>
        <button type="button" className="button button-tertiary button-small" onClick={() => setSteps(0)}>
          Start again
        </button>
      </div>
      <Readout>
        {steps === 0
          ? "Press Next prime. The smallest number not yet crossed out is prime; then every multiple of it is crossed out."
          : done
            ? `Finished. Every number left is prime: there are ${N - 1 - crossed.size} primes up to 100. We could stop at ${last}, because ${last} × ${last} = ${last * last} is already more than 100.`
            : `${last} is prime, so its multiples ${last * 2}, ${last * 3}, … are crossed out. (Those below ${last * last} were already crossed out by smaller primes.)`}
      </Readout>
    </figure>
  );
}
