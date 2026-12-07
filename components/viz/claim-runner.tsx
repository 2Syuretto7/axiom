"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check, Cross } from "@/components/ui/icons";
import { RUN_CLAIMS, runClaim } from "@/lib/viz/proof";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

/** Thousands set off with commas, as the lessons write them. */
const big = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/**
 * A claim about every value, tested one value at a time. Each value that
 * fits is evidence and nothing more; the first value that fails refutes the
 * claim outright, however many fitted before it.
 */
export function ClaimRunner() {
  const [which, setWhich] = useState(0);
  const [shown, setShown] = useState(0);
  const claim = RUN_CLAIMS[which];
  const run = runClaim(claim);
  const pick = (i: number) => {
    setWhich(i);
    setShown(0);
  };
  const tested = run.results.slice(0, shown);
  const broken = shown > run.firstFailure;
  const last = tested.at(-1);
  const name = claim.key === "mersenne" ? "p" : "n";
  const status =
    shown === 0
      ? `${claim.text} Press Next value to test it.`
      : broken
        ? `${name} = ${last!.n}: ${claim.shown(last!.n)} = ${big(last!.value)} = ${last!.factors.map(big).join(" × ")}, not prime. One counterexample refutes the claim, after ${run.firstFailure} values that fitted.`
        : `${name} = ${last!.n}: ${claim.shown(last!.n)} = ${big(last!.value)}, prime. ${shown} ${shown === 1 ? "value fits" : "values fit"} so far, which proves nothing about the next.`;

  return (
    <Figure
      kind="claim-runner"
      title="Running a claim until it breaks"
      description={
        <>
          A claim about every value, tested one value at a time: Euler&apos;s n² + n + 41, which is
          prime for every n from 0 to 39 and fails at 40; Fermat&apos;s claim that 2 to the power
          2ⁿ, plus 1, is always prime, which fails at n = 5; and the claim that 2ᵖ − 1 is prime for
          every prime p, which fails at p = 11. Each value that fits is listed with a tick; the
          first that fails is listed with a cross and its factors, and it refutes the claim.
        </>
      }
    >
      <Choice
        label="Claim"
        options={RUN_CLAIMS.map((c, i) => ({ value: i, label: c.label }))}
        value={which}
        onChange={pick}
      />
      <ControlRow>
        <Control disabled={broken} onClick={() => setShown((s) => s + 1)}>
          Next value
        </Control>
        <Control disabled={broken} onClick={() => setShown(run.firstFailure + 1)}>
          Run to a failure
        </Control>
        <Control disabled={shown === 0} onClick={() => setShown(0)}>
          Start again
        </Control>
      </ControlRow>
      <ol
        className="mt-4 flex flex-wrap gap-1.5"
        aria-label="Values tested"
        data-testid="values"
        data-count={shown}
      >
        {tested.map((r) => (
          <li
            key={r.n}
            data-n={r.n}
            data-mark={r.prime ? "fits" : "fails"}
            aria-label={`${name} = ${r.n}: ${r.prime ? "prime, fits" : "not prime, fails"}`}
            className={cn(
              "flex h-10 min-w-12 items-center justify-between gap-1 border px-1.5 font-mono text-small",
              r.prime ? "border-line text-fg-secondary" : "border-warning text-warning",
            )}
          >
            <span>{r.n}</span>
            <span aria-hidden="true">{r.prime ? <Check /> : <Cross />}</span>
          </li>
        ))}
      </ol>
      <VizStatus verdict={shown === 0 ? "start" : broken ? "refuted" : "holding"}>
        {status}
      </VizStatus>
    </Figure>
  );
}
