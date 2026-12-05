"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Check, Cross, Dashes } from "@/components/ui/icons";
import { DOMAINS, QUANTIFIED_CLAIMS, checkClaim, numeral } from "@/lib/viz/quantifiers";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

type Mark = "holds" | "counterexample" | "witness" | "fails";

const LOOK: Record<Mark, { icon: ReactNode; word: string; className: string }> = {
  holds: { icon: <Check />, word: "Holds", className: "border-line text-fg-secondary" },
  counterexample: {
    icon: <Cross />,
    word: "Counterexample",
    className: "border-warning text-warning",
  },
  witness: {
    icon: <Check />,
    word: "Witness",
    className: "border-focus bg-active-fill text-active",
  },
  fails: { icon: <Dashes />, word: "Fails", className: "border-line text-fg-faint" },
};

const list = (xs: number[]) =>
  xs.length === 1
    ? numeral(xs[0])
    : `${xs.slice(0, -1).map(numeral).join(", ")} and ${numeral(xs[xs.length - 1])}`;

/**
 * A claim with one quantifier, checked over a small domain that can be
 * changed. A universal claim is refuted by any counterexample, and an
 * existential one proved by any witness, so the same claim can be true
 * over one domain and false over another.
 */
export function QuantifierChecker() {
  const [which, setWhich] = useState(0);
  const [domainIndex, setDomainIndex] = useState(0);
  const claim = QUANTIFIED_CLAIMS[which];
  const domain = DOMAINS[domainIndex];
  const { truth, settling } = checkClaim(claim, domain);
  const all = claim.quantifier === "all";
  const marks = domain.values.map((x): Mark =>
    all ? (claim.holds(x) ? "holds" : "counterexample") : claim.holds(x) ? "witness" : "fails",
  );
  const used: Mark[] = all ? ["holds", "counterexample"] : ["witness", "fails"];

  return (
    <Figure
      kind="quantifier-checker"
      title="The domain decides"
      description={
        <>
          A claim with one quantifier, for all or there exists, and a domain of values for its
          variable: whole numbers, integers or halves. Each value in the domain is marked. For a for
          all claim, a value is a counterexample if it makes the predicate false; for a there exists
          claim, a value is a witness if it makes it true. The status gives the claim&apos;s truth
          over that domain and the values that settle it.
        </>
      }
    >
      <Choice
        label="Claim"
        options={QUANTIFIED_CLAIMS.map((c, i) => ({ value: i, label: c.label }))}
        value={which}
        onChange={setWhich}
      />
      <div className="mt-3">
        <Choice
          label="Domain"
          options={DOMAINS.map((d, i) => ({ value: i, label: d.label }))}
          value={domainIndex}
          onChange={setDomainIndex}
        />
      </div>
      <p className="mt-4 border border-line p-3 text-body text-fg" data-testid="claim">
        {claim.label}, over {domain.words}.
      </p>
      <ul
        className="mt-4 grid grid-cols-6 gap-1.5"
        aria-label={`The values: ${domain.words}`}
        data-testid="values"
      >
        {domain.values.map((x, i) => {
          const l = LOOK[marks[i]];
          return (
            <li
              key={x}
              data-x={x}
              data-mark={marks[i]}
              aria-label={`${numeral(x)}: ${l.word}`}
              className={cn(
                "flex h-11 items-center justify-between gap-1 border px-1.5 font-mono text-small",
                l.className,
              )}
            >
              <span>{numeral(x)}</span>
              <span aria-hidden="true">{l.icon}</span>
            </li>
          );
        })}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-small text-fg-secondary">
        {used.map((k) => (
          <li key={k} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true">{LOOK[k].icon}</span>
            {LOOK[k].word}
          </li>
        ))}
      </ul>
      <VizStatus verdict={truth ? "true" : "false"}>
        {all
          ? truth
            ? `True over ${domain.words}: every value makes the predicate true, so there is no counterexample.`
            : `False over ${domain.words}: ${list(settling)} ${settling.length === 1 ? "is a counterexample" : "are counterexamples"}, and one is enough.`
          : truth
            ? `True over ${domain.words}: ${list(settling)} ${settling.length === 1 ? "is a witness" : "are witnesses"}, and one is enough.`
            : `False over ${domain.words}: no value makes the predicate true, so there is no witness.`}
      </VizStatus>
    </Figure>
  );
}
