"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { listed, roster } from "@/lib/viz/sets";
import {
  CLASS_RELATIONS,
  CLASS_SET,
  classOf,
  classesOf,
  overlapping,
  properties,
} from "@/lib/viz/relations";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * The numbers 1 to 12 under a relation chosen from a list, with the class
 * of a chosen number marked and every class listed. An equivalence
 * relation sorts the numbers into classes that never overlap; a relation
 * that is not transitive gives sets that overlap without being equal.
 */
export function ClassFinder() {
  const [key, setKey] = useState(CLASS_RELATIONS[1].key);
  const [a, setA] = useState(4);
  const rel = CLASS_RELATIONS.find((r) => r.key === key)!;
  const mine = classOf(CLASS_SET, rel.holds, a);
  const classes = classesOf(CLASS_SET, rel.holds);
  const clash = overlapping(CLASS_SET, rel.holds);
  const v = properties(CLASS_SET, rel.holds);
  const equivalence = v.reflexive.holds && v.symmetric.holds && v.transitive.holds;

  const status =
    equivalence || !clash
      ? `[${a}] = ${roster(mine)}: every number that ${rel.says} ${a}. The ${classes.length} classes never overlap, and every number from 1 to 12 is in exactly one of them.`
      : `This relation is not transitive (${v.transitive.witness!.slice(0, 2).join(" and ")} are related, and so are ${v.transitive.witness!.slice(1).join(" and ")}, but not ${v.transitive.witness![0]} and ${v.transitive.witness![2]}), so the sets it gives overlap without being equal: ${roster(clash[0])} and ${roster(clash[1])} share ${listed(clash[0].filter((m) => clash[1].includes(m)))}.`;

  return (
    <Figure
      kind="class-finder"
      title="Sorting into classes"
      description={
        <>
          The whole numbers 1 to 12 and a relation on them, chosen from a list, with a member chosen
          too. The numbers related to the chosen member, its class, are marked, and every class is
          listed. For an equivalence relation the classes never overlap and every number is in
          exactly one. For a relation that is not transitive, such as differing by at most 1, the
          sets of related numbers overlap without being equal, so they cannot be classes.
        </>
      }
    >
      <Choice
        label="Relation"
        options={CLASS_RELATIONS.map((r) => ({ value: r.key, label: r.label }))}
        value={key}
        onChange={setKey}
      />
      <div className="mt-3">
        <Choice
          label="Member"
          options={CLASS_SET.map((n) => ({ value: n, label: String(n) }))}
          value={a}
          onChange={setA}
        />
      </div>
      <ol
        className="mt-4 grid grid-cols-6 gap-1.5"
        aria-label="The numbers 1 to 12"
        data-testid="numbers"
        data-class={mine.join(",")}
      >
        {CLASS_SET.map((n) => {
          const inClass = mine.includes(n);
          return (
            <li
              key={n}
              data-n={n}
              data-in-class={inClass ? "true" : "false"}
              aria-label={`${n}: ${inClass ? `related to ${a}` : `not related to ${a}`}`}
              className={cn(
                "flex h-10 items-center justify-center border font-mono text-small tabular-nums",
                inClass ? "border-focus bg-active-fill text-active" : "border-line text-fg-faint",
              )}
            >
              {n}
            </li>
          );
        })}
      </ol>
      <p className="mt-4 font-mono text-mono-label uppercase text-fg-faint">
        {equivalence ? "The classes" : "The sets of related numbers"}
      </p>
      <ul
        className="mt-2 flex flex-wrap gap-2 font-mono text-small text-fg"
        data-testid="classes"
        data-count={classes.length}
      >
        {classes.map((c) => (
          <li key={c.join()} className="border border-line px-2 py-1">
            {roster(c)}
          </li>
        ))}
      </ul>
      <VizStatus verdict={equivalence ? "classes" : "overlap"}>{status}</VizStatus>
    </Figure>
  );
}
