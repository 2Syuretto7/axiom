"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { EUCLID_PRIMES, euclid } from "@/lib/viz/proof";
import { VizStatus } from "./controls";
import { Figure } from "./figure";

const times = (ns: number[]) => ns.join(" × ");

/**
 * Euclid's construction on a list of primes: multiply them, add one, and
 * factorise the result. Every prime on the list divides the product, so none
 * divides the product plus one, and each prime factor found is missing from
 * the list. The number itself need not be prime.
 */
export function EuclidMachine() {
  const [list, setList] = useState<number[]>([2, 3, 5]);
  const e = euclid(list);
  const toggle = (p: number) =>
    setList((l) =>
      l.includes(p)
        ? l.length > 1
          ? l.filter((x) => x !== p)
          : l
        : [...l, p].sort((a, b) => a - b),
    );
  const status = e.prime
    ? `N = ${e.n} is itself prime, and it is not on the list: the list was not every prime.`
    : `N = ${e.n} = ${times(e.factors)} is not prime, but none of its prime factors is on the list: the list was still not every prime.`;

  return (
    <Figure
      kind="euclid-machine"
      title="Euclid's construction"
      description={
        <>
          Choose a list of primes from 2, 3, 5, 7, 11 and 13. The figure multiplies them, adds one
          to make N, and breaks N into primes. Each prime on the list divides the product, so it
          leaves remainder 1 when it divides N, and none of N&apos;s prime factors is on the list.
          Sometimes N is prime, and sometimes, as with all six, it is not; either way the list
          missed a prime.
        </>
      }
    >
      <div
        role="group"
        aria-label="Primes on the list"
        className="flex flex-wrap items-center gap-2"
      >
        <span className="text-small text-fg-secondary">Primes on the list</span>
        {EUCLID_PRIMES.map((p) => {
          const on = list.includes(p);
          return (
            <button
              key={p}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(p)}
              className={cn(
                "inline-flex h-10 min-w-10 items-center justify-center rounded-control border border-line bg-canvas px-3 font-mono text-small text-fg-secondary hover:border-fg-faint hover:text-fg",
                on &&
                  "border-focus bg-active-fill text-active hover:border-focus hover:text-active",
              )}
            >
              {p}
            </button>
          );
        })}
      </div>
      <dl
        className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border border-line p-3 font-mono text-small"
        data-testid="construction"
        data-n={e.n}
        data-factors={e.factors.join(",")}
      >
        <dt className="text-fg-faint">Product</dt>
        <dd className="break-words text-fg">
          {times(list)} = {e.product}
        </dd>
        <dt className="text-fg-faint">N</dt>
        <dd className="text-fg">
          {e.product} + 1 = {e.n}
        </dd>
        <dt className="text-fg-faint">Factors</dt>
        <dd className="text-fg">{e.prime ? `${e.n} is prime` : times(e.factors)}</dd>
      </dl>
      <VizStatus verdict={e.prime ? "prime" : "composite"}>{status}</VizStatus>
    </Figure>
  );
}
