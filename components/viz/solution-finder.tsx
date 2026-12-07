"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check } from "@/components/ui/icons";
import { COUNT_WORDS, EQUATIONS, SEARCH } from "@/lib/viz/proof";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * An equation, its integer solutions from −10 to 10 marked, and how many
 * solutions it has in all, with the reason. The search shows only a window;
 * the reason is what settles the count, the way a proof of existence and
 * uniqueness does.
 */
export function SolutionFinder() {
  const [which, setWhich] = useState(0);
  const eq = EQUATIONS[which];
  const found = SEARCH.filter(eq.holds);
  const seen =
    found.length === 0
      ? "No integer from −10 to 10 works."
      : found.length === SEARCH.length
        ? "Every integer from −10 to 10 works."
        : `From −10 to 10, ${found.join(" and ")} ${found.length === 1 ? "works" : "work"}.`;

  return (
    <Figure
      kind="solution-finder"
      title="How many solutions"
      description={
        <>
          Choose an equation. The integers from −10 to 10 are shown, with a tick on each one that
          solves it. A search can only look at a window, so the status gives the count of all the
          integer solutions, none, exactly one, exactly two or infinitely many, and the reason that
          proves it.
        </>
      }
    >
      <Choice
        label="Equation"
        options={EQUATIONS.map((e, i) => ({ value: i, label: e.label }))}
        value={which}
        onChange={setWhich}
      />
      <ul
        className="mt-4 grid grid-cols-7 gap-1.5"
        aria-label="The integers from −10 to 10"
        data-testid="search"
        data-found={found.length}
      >
        {SEARCH.map((x) => {
          const on = eq.holds(x);
          return (
            <li
              key={x}
              data-x={x}
              data-mark={on ? "solution" : "not"}
              aria-label={`${x}: ${on ? "a solution" : "not a solution"}`}
              className={cn(
                "flex h-12 flex-col items-center justify-center gap-0.5 border font-mono text-small",
                on ? "border-focus bg-active-fill text-active" : "border-line text-fg-faint",
              )}
            >
              <span>{x}</span>
              <span aria-hidden="true" className="inline-flex h-3 items-center">
                {on ? <Check width={12} height={12} /> : null}
              </span>
            </li>
          );
        })}
      </ul>
      <VizStatus verdict={eq.count}>
        {seen} {COUNT_WORDS[eq.count]} in all: {eq.reason}
      </VizStatus>
    </Figure>
  );
}
