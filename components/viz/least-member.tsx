"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { SEARCH_SETS, search } from "@/lib/viz/induction";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const SHOWN = 12;

/**
 * A search for the least member of a set. For a set of whole numbers it
 * counts up from 0 and stops at the first member; for the negative integers
 * and the positive fractions it goes down and never stops, since below each
 * member is another.
 */
export function LeastMember() {
  const [key, setKey] = useState(SEARCH_SETS[0].key);
  const set = SEARCH_SETS.find((s) => s.key === key)!;
  const result = search(set);

  let status: string;
  let trail: Array<{ label: string; member: boolean }> = [];
  let least = "none";
  if (result.verdict === "found") {
    least = String(result.least);
    const tail = result.checked.slice(-SHOWN);
    trail = tail.map((n) => ({ label: String(n), member: n === result.least }));
    status = `Counting up from 0, the first member is ${result.least}, after ${result.checked.length - 1} numbers that are not members. The search had to stop: the whole numbers start at 0, and there are only finitely many below any member.`;
  } else if (result.verdict === "empty") {
    status = `${result.reason}, so the set is empty and has no least member. The principle says nothing about it, since it speaks only of non-empty sets.`;
  } else if (result.verdict === "unbounded") {
    trail = result.trail.map((n) => ({ label: String(n), member: true }));
    status = `Every negative integer has another below it: −1, −2, −3 and on without end. The set is not empty, yet it has no least member, because the integers have no starting point.`;
  } else {
    trail = result.trail.map(([a, b]) => ({ label: `${a}/${b}`, member: true }));
    status = `Below any positive fraction a/b is a/2b, also above 0: 1/2, 1/4, 1/8 and on without end. The set has a lower bound, 0, but no least member.`;
  }

  return (
    <Figure
      kind="least-member"
      title="Looking for the least member"
      description={
        <>
          A set chosen from a short list, and a search for its least member. For a set of whole
          numbers the search counts up from 0 and marks the first member it meets. For the negative
          integers and the positive fractions the search goes downwards, and each member has a
          smaller one below it, so it never ends.
        </>
      }
    >
      <Choice
        label="Set"
        options={SEARCH_SETS.map((s) => ({ value: s.key, label: s.label }))}
        value={key}
        onChange={setKey}
      />
      <ol
        className="mt-4 flex flex-wrap gap-1.5"
        aria-label="The search"
        data-testid="search"
        data-least={least}
      >
        {trail.map((t, i) => (
          <li
            key={i}
            data-member={t.member ? "true" : "false"}
            className={cn(
              "flex h-10 min-w-12 items-center justify-center border px-2 font-mono text-small tabular-nums",
              t.member ? "border-focus bg-active-fill text-active" : "border-line text-fg-faint",
            )}
          >
            {t.label}
          </li>
        ))}
        {result.verdict === "unbounded" || result.verdict === "no-least" ? (
          <li className="flex h-10 items-center px-2 text-small text-fg-secondary">and on</li>
        ) : null}
      </ol>
      <VizStatus verdict={result.verdict}>{status}</VizStatus>
    </Figure>
  );
}
