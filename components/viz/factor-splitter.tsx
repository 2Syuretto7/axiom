"use client";

import { useState } from "react";
import { SPLIT_NUMBERS, leaves, split, splitCount, type Split } from "@/lib/viz/induction";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

function Node({ s }: { s: Split }) {
  return (
    <li data-n={s.n} data-prime={s.parts ? "false" : "true"}>
      <p className="py-1 font-mono text-small tabular-nums">
        {s.parts ? (
          <span className="text-fg">
            {s.n} = {s.parts[0].n} × {s.parts[1].n}
            <span className="text-fg-secondary">, both smaller than {s.n}</span>
          </span>
        ) : (
          <span className="text-active">{s.n} is prime</span>
        )}
      </p>
      {s.parts && (
        <ul className="border-l border-line pl-4" aria-label={`The factors of ${s.n}`}>
          <Node s={s.parts[0]} />
          <Node s={s.parts[1]} />
        </ul>
      )}
    </li>
  );
}

/**
 * The proof that every number from 2 up is a product of primes, followed
 * down for one number: each number that is not prime splits into two
 * smaller factors, which strong induction has already dealt with, until only
 * primes are left.
 */
export function FactorSplitter() {
  const [n, setN] = useState(60);
  const tree = split(n);
  const primes = leaves(tree);
  const splits = splitCount(tree);
  const status = tree.parts
    ? `${n} = ${primes.join(" × ")}: ${primes.length} primes after ${splits} ${splits === 1 ? "split" : "splits"}. Each split leaned on two smaller numbers, not on ${n - 1}, which is why the proof needs strong induction.`
    : `${n} is prime, so the step has nothing to split: a prime is a product of one prime.`;

  return (
    <Figure
      kind="factor-splitter"
      title="Splitting into primes"
      description={
        <>
          A number chosen from a short list, split as the proof splits it. A number that is not
          prime is written as its least factor above 1 times the rest, and each factor that is not
          prime is split again, until only primes are left. Each split is indented under the number
          it came from.
        </>
      }
    >
      <Choice
        label="Number"
        options={SPLIT_NUMBERS.map((x) => ({ value: x, label: String(x) }))}
        value={n}
        onChange={setN}
      />
      <ul
        className="mt-4"
        aria-label={`Splitting ${n}`}
        data-testid="splits"
        data-primes={primes.length}
        data-splits={splits}
      >
        <Node s={tree} />
      </ul>
      <VizStatus verdict={tree.parts ? "product" : "prime"}>{status}</VizStatus>
    </Figure>
  );
}
