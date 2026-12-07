"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { listed, roster } from "@/lib/viz/sets";
import {
  CANDIDATES,
  PART_SET,
  checkPartition,
  coverCount,
  sameBlockPairs,
} from "@/lib/viz/relations";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

/** How often a number appears among the blocks, in a word. */
const times = (k: number) =>
  k === 0 ? "none" : k === 1 ? "once" : k === 2 ? "twice" : `${k} times`;

/**
 * A family of blocks over {1, ..., 8}, chosen from a list, checked against
 * the three conditions for a partition: no empty block, no member in two
 * blocks, no member left out. Each member shows how many blocks it is in.
 */
export function PartitionChecker() {
  const [key, setKey] = useState(CANDIDATES[0].key);
  const c = CANDIDATES.find((x) => x.key === key)!;
  const verdict = checkPartition(PART_SET, c.blocks);
  const counts = coverCount(PART_SET, c.blocks);
  const twice = PART_SET.filter((_, i) => counts[i] > 1);
  const never = PART_SET.filter((_, i) => counts[i] === 0);

  const status = {
    partition: `Every number from 1 to 8 is in exactly one block, and no block is empty: a partition into ${c.blocks.length} ${c.blocks.length === 1 ? "block" : "blocks"}. "Is in the same block as" is an equivalence relation with these blocks as its classes, and it has ${sameBlockPairs(c.blocks)} pairs.`,
    overlap: `${listed(twice)} ${twice.length === 1 ? "is" : "are"} in two blocks, so the blocks overlap. Not a partition.`,
    missing: `${listed(never)} ${never.length === 1 ? "is" : "are"} in no block, so the blocks do not cover the set. Not a partition.`,
    "empty-block":
      "Every number is in exactly one block, but one block is empty, and a partition has no empty blocks. Not a partition.",
  }[verdict];

  return (
    <Figure
      kind="partition-checker"
      title="Is it a partition?"
      description={
        <>
          The whole numbers 1 to 8 and a family of blocks, chosen from a list. Each block is shown
          with its members, and each number shows how many blocks it is in. The family is a
          partition when no block is empty and every number is in exactly one block; otherwise the
          figure names the condition that fails.
        </>
      }
    >
      <Choice
        label="Blocks"
        options={CANDIDATES.map((x) => ({ value: x.key, label: x.label }))}
        value={key}
        onChange={setKey}
      />
      <ul
        className="mt-4 flex flex-wrap gap-2 font-mono text-small text-fg"
        data-testid="blocks"
        data-count={c.blocks.length}
      >
        {c.blocks.map((b, i) => (
          <li
            key={i}
            className={cn("border px-2 py-1", b.length === 0 ? "border-warning" : "border-line")}
          >
            {roster(b)}
          </li>
        ))}
      </ul>
      <ol
        className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-8"
        aria-label="How many blocks each number is in: none, once or twice"
        data-testid="members"
      >
        {PART_SET.map((n, i) => (
          <li
            key={n}
            data-n={n}
            data-count={counts[i]}
            className={cn(
              "flex h-14 flex-col items-center justify-center border font-mono tabular-nums",
              counts[i] === 1 ? "border-line text-fg" : "border-warning text-warning",
            )}
          >
            <span className="text-small">{n}</span>
            <span className="text-mono-label">{times(counts[i])}</span>
          </li>
        ))}
      </ol>
      <VizStatus verdict={verdict}>{status}</VizStatus>
    </Figure>
  );
}
