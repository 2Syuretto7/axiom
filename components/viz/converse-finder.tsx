"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { CONDITIONALS, converseFails, sortCase, type Case } from "@/lib/viz/fallacies";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const UP_TO = 30;

const LOOK: Record<Case, string> = {
  both: "border-fg-secondary bg-active-fill text-fg",
  "q-only": "border-2 border-warning text-warning",
  "p-only": "border-2 border-warning bg-raised text-warning",
  neither: "border-line text-fg-faint",
};

const list = (ns: number[]) =>
  ns.length <= 1 ? ns.join("") : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;

/**
 * The numbers 1 to 30, sorted by a conditional "if p then q". No number has
 * p without q, so the conditional holds. The numbers with q and not p are the
 * places where reasoning backwards, from q to p, goes wrong.
 */
export function ConverseFinder() {
  const [key, setKey] = useState(CONDITIONALS[0].key);
  const c = CONDITIONALS.find((x) => x.key === key)!;
  const fails = converseFails(c, UP_TO);

  return (
    <Figure
      kind="converse-finder"
      title="Converse finder"
      description={
        <>
          The numbers from 1 to 30, each sorted by a conditional of the form if p, then q. Numbers
          with both p and q are shaded. Numbers with q but not p are outlined: each one is a place
          where the converse, if q then p, fails, and where affirming the consequent would reach a
          false conclusion from true premises. Numbers with neither are faint. No number has p
          without q, which is what it means for the conditional itself to hold.
        </>
      }
    >
      <Choice
        label="Conditional"
        value={key}
        options={CONDITIONALS.map((x) => ({ value: x.key, label: x.label }))}
        onChange={setKey}
      />
      <div className="mt-4 space-y-1 text-small text-fg-secondary">
        <p>
          Conditional: if n is {c.p}, then n is {c.q}.
        </p>
        <p>
          Converse: if n is {c.q}, then n is {c.p}.
        </p>
      </div>
      <ol
        aria-hidden="true"
        data-testid="numbers"
        className="mt-4 grid grid-cols-10 gap-1 font-mono text-small tabular-nums"
      >
        {Array.from({ length: UP_TO }, (_, i) => {
          const n = i + 1;
          const kind = sortCase(c, n);
          return (
            <li
              key={n}
              data-kind={kind}
              className={cn("flex aspect-square items-center justify-center border", LOOK[kind])}
            >
              {n}
            </li>
          );
        })}
      </ol>
      <VizStatus verdict={fails.length ? "converse-fails" : "converse-holds"}>
        No number from 1 to {UP_TO} is {c.p} without being {c.q}, so the conditional holds.{" "}
        {fails.length
          ? `The converse fails at ${list(fails)}: ${fails.length === 1 ? "it is" : "each is"} ${c.q} and not ${c.p}. Reasoning backwards from "n is ${c.q}" would go wrong there.`
          : `The converse holds as well: here, reasoning backwards never goes wrong.`}
      </VizStatus>
    </Figure>
  );
}
