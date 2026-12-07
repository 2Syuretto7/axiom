"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check, Cross } from "@/components/ui/icons";
import { SUBSET_PAIRS, checkSubset, listed, roster } from "@/lib/viz/sets";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

type Way = "forward" | "back";

/**
 * Is one set a subset of another? Every member of the first is looked for in
 * the second, in order, and the check stops at the first member that is
 * missing: one is enough to show the first set is not a subset. The sets
 * are drawn from the whole numbers 1 to 30.
 */
export function SubsetChecker() {
  const [key, setKey] = useState(SUBSET_PAIRS[0].key);
  const [way, setWay] = useState<Way>("forward");
  const pair = SUBSET_PAIRS.find((p) => p.key === key)!;
  const [a, b] = way === "forward" ? [pair.a, pair.b] : [pair.b, pair.a];
  const check = checkSubset(a.members, b.members);

  const status =
    check.verdict === "empty"
      ? `The ${a.label} has no members, so there is nothing to look for, and no member of it can be missing from the ${b.label}. The ${a.label} is a subset.`
      : check.verdict === "subset"
        ? `Every one of the ${a.label}, ${listed(a.members)}, is among the ${b.label}. So from 1 to 30 the ${a.label} form a subset of the ${b.label}.`
        : b.members.length === 0
          ? `${check.witness} is one of the ${a.label}, and the ${b.label} has no members at all. One missing member is enough: the ${a.label} are not a subset of the ${b.label}.`
          : `${check.witness} is one of the ${a.label} but not one of the ${b.label}. One missing member is enough: the ${a.label} are not a subset of the ${b.label}.`;

  return (
    <Figure
      kind="subset-checker"
      title="Checking a subset"
      description={
        <>
          Two sets of whole numbers from 1 to 30, chosen from a short list, and a direction: is the
          first a subset of the second, or the second of the first? Each member of the set being
          checked is looked for in the other, in order, marked with a tick if it is there and a
          cross if it is not. The check stops at the first cross, since one missing member is
          enough.
        </>
      }
    >
      <Choice
        label="Sets"
        options={SUBSET_PAIRS.map((p) => ({ value: p.key, label: p.label }))}
        value={key}
        onChange={setKey}
      />
      <div className="mt-3">
        <Choice
          label="Check"
          options={[
            { value: "forward" as Way, label: "First in second" },
            { value: "back" as Way, label: "Second in first" },
          ]}
          value={way}
          onChange={setWay}
        />
      </div>
      <dl className="mt-4 grid gap-1 text-small" data-testid="sets">
        <div>
          <dt className="inline text-fg-secondary">Checking the {a.label}: </dt>
          <dd className="inline font-mono text-fg">{roster(a.members)}</dd>
        </div>
        <div>
          <dt className="inline text-fg-secondary">Against the {b.label}: </dt>
          <dd className="inline font-mono text-fg">{roster(b.members)}</dd>
        </div>
      </dl>
      <ol
        className="mt-4 flex flex-wrap gap-1.5"
        aria-label="Members checked"
        data-testid="checked"
        data-witness={check.witness ?? "none"}
      >
        {check.checked.map((c) => (
          <li
            key={c.n}
            data-n={c.n}
            data-inside={c.inside ? "true" : "false"}
            aria-label={`${c.n}: ${c.inside ? "found" : "missing"}`}
            className={cn(
              "flex h-10 min-w-14 items-center justify-center gap-1 border px-2 font-mono text-small tabular-nums",
              c.inside ? "border-line text-fg" : "border-warning text-warning",
            )}
          >
            {c.n}
            <span aria-hidden="true" className="inline-flex">
              {c.inside ? <Check width={12} height={12} /> : <Cross width={12} height={12} />}
            </span>
          </li>
        ))}
      </ol>
      <VizStatus verdict={check.verdict}>{status}</VizStatus>
    </Figure>
  );
}
