"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { firstCrossedBy, SIEVE_PRIMES, sieve, type SieveState } from "@/lib/viz/numbers";
import { Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const LIMIT = 100;

const LOOK: Record<SieveState, string> = {
  one: "border-line text-fg-faint",
  prime: "border-2 border-focus bg-active-fill text-active",
  crossed: "border-line text-fg-faint line-through",
  open: "border-fg-faint text-fg",
};

/**
 * The sieve of Eratosthenes on 1 to 100. Each press crosses out the larger
 * multiples of the next prime. After 2, 3, 5 and 7, every number left is
 * prime, because a composite number up to 100 has a factor no larger than 10.
 */
export function Sieve() {
  const [steps, setSteps] = useState(0);
  const states = sieve(LIMIT, steps);
  const done = steps === SIEVE_PRIMES.length;
  const next = SIEVE_PRIMES[steps];
  const last = SIEVE_PRIMES[steps - 1];
  const primes = states.filter((s) => s === "prime").length;
  const fresh = last ? firstCrossedBy(last, LIMIT) : [];

  return (
    <Figure
      kind="sieve"
      title="Sieve of Eratosthenes"
      description={
        <>
          The numbers from 1 to 100 in rows of ten. The number 1 is faint, since it is neither prime
          nor composite. Each step circles the next prime, 2, then 3, 5 and 7, and crosses out every
          larger multiple of it. The first number each prime crosses out for the first time is its
          square, since smaller multiples have a smaller factor and are already gone. After 7, every
          number still standing is prime: 25 primes up to 100.
        </>
      }
    >
      <ol
        aria-hidden="true"
        data-testid="numbers"
        className="grid grid-cols-10 gap-0.5 font-mono text-small tabular-nums"
      >
        {states.map((s, i) => (
          <li
            key={i}
            data-state={s}
            className={cn("flex aspect-square items-center justify-center border", LOOK[s])}
          >
            {i + 1}
          </li>
        ))}
      </ol>
      <VizStatus verdict={done ? "done" : `step-${steps}`}>
        {steps === 0
          ? "Nothing crossed out yet. 2 is the first prime: no smaller number but 1 divides it."
          : done
            ? `Crossed out the larger multiples of 7, starting from 49 = 7 × 7. Every number still standing is prime: ${primes} primes up to ${LIMIT}.`
            : `Crossed out the larger multiples of ${last}. The first not already crossed out was ${fresh[0]} = ${last} × ${last}. The next number standing, ${next}, is prime.`}
      </VizStatus>
      <ControlRow>
        <Control disabled={done} onClick={() => setSteps((k) => k + 1)}>
          {done ? "Sieve finished" : `Cross out multiples of ${next}`}
        </Control>
        <Control disabled={steps === 0} onClick={() => setSteps(0)}>
          Start again
        </Control>
      </ControlRow>
    </Figure>
  );
}
