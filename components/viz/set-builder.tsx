"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { BUILD_RULES, BUILD_TOPS, build, range, roster } from "@/lib/viz/sets";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A set given by a rule, and the same set listed. Each whole number from 1
 * up to a chosen top is tested against the rule; those that pass are the
 * members, listed in curly brackets with their number.
 */
export function SetBuilder() {
  const [key, setKey] = useState(BUILD_RULES[2].key);
  const [top, setTop] = useState<number>(BUILD_TOPS[0]);
  const rule = BUILD_RULES.find((r) => r.key === key)!;
  const members = build(rule, top);
  const empty = members.length === 0;
  const status = empty
    ? `No whole number from 1 to ${top} has the property "${rule.says}", so the rule gives the empty set, ∅, with 0 members.`
    : `The rule picks out ${members.length} of the numbers from 1 to ${top}. Listed, the set is ${roster(members)}, so it has ${members.length} ${members.length === 1 ? "member" : "members"}.`;

  return (
    <Figure
      kind="set-builder"
      title="From a rule to a list"
      description={
        <>
          A set described by a rule: the whole numbers n from 1 up to a chosen top such that n has a
          chosen property. Every number in that range is tested, the ones that pass are marked as
          members, and the set is then written as a list in curly brackets, with its size. A rule
          that no number passes gives the empty set.
        </>
      }
    >
      <Choice
        label="Property"
        options={BUILD_RULES.map((r) => ({ value: r.key, label: r.label }))}
        value={key}
        onChange={setKey}
      />
      <div className="mt-3">
        <Choice
          label="Up to"
          options={BUILD_TOPS.map((t) => ({ value: t, label: String(t) }))}
          value={top}
          onChange={setTop}
        />
      </div>
      <p className="mt-4 border border-line p-3 font-mono text-small text-fg" data-testid="rule">
        {`{n : 1 ≤ n ≤ ${top}, ${rule.says}}`}
      </p>
      <ol
        className="mt-4 grid grid-cols-5 gap-1.5 sm:grid-cols-10"
        aria-label="The numbers tested"
        data-testid="numbers"
        data-size={members.length}
      >
        {range(1, top).map((n) => {
          const member = members.includes(n);
          return (
            <li
              key={n}
              data-n={n}
              data-member={member ? "true" : "false"}
              aria-label={`${n}: ${member ? "a member" : "not a member"}`}
              className={cn(
                "flex h-10 items-center justify-center border font-mono text-small tabular-nums",
                member ? "border-focus bg-active-fill text-active" : "border-line text-fg-faint",
              )}
            >
              {n}
            </li>
          );
        })}
      </ol>
      <p className="mt-4 font-mono text-small text-fg" data-testid="roster">
        {roster(members)}
      </p>
      <VizStatus verdict={empty ? "empty" : "listed"}>{status}</VizStatus>
    </Figure>
  );
}
