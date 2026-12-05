"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "sufficient" | "necessary" | "both" | "neither";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "sufficient", label: "Sufficient only" },
  { key: "necessary", label: "Necessary only" },
  { key: "both", label: "Both" },
  { key: "neither", label: "Neither" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Being a square, for being a rectangle.",
    answer: "sufficient",
    why: "Every square is a rectangle, but a sheet of A4 paper is a rectangle without being a square.",
  },
  {
    text: "Being a rectangle, for being a square.",
    answer: "necessary",
    why: "Nothing is a square without being a rectangle, but being a rectangle does not make it one.",
  },
  {
    text: "Oxygen, for a fire.",
    answer: "necessary",
    why: "Without oxygen, no fire; but oxygen alone does not start one.",
  },
  {
    text: "Being a multiple of 6, for being a multiple of 2 and of 3.",
    answer: "both",
    why: "Each guarantees the other, so both arrows hold.",
  },
  {
    text: "Being even, for being a multiple of 3.",
    answer: "neither",
    why: "4 is even and not a multiple of 3, and 3 is a multiple of 3 and not even.",
  },
  {
    text: "Scoring 100 marks, for passing a test with a pass mark of 40.",
    answer: "sufficient",
    why: "100 marks guarantees a pass, but 40 is enough.",
  },
  {
    text: "Being 18 or over, for voting in India.",
    answer: "necessary",
    why: "Nobody under 18 may vote, but a voter must also be a citizen on the roll.",
  },
  {
    text: "A triangle having three equal sides, for its having three equal angles.",
    answer: "both",
    why: "A triangle has three equal sides exactly when it has three equal angles.",
  },
];

/** Sort claims of the form "A, for B" by whether A is sufficient, necessary, both or neither. */
export function ConditionSorter() {
  return (
    <Figure
      kind="condition-sorter"
      title="Necessary or sufficient"
      description={
        <>
          Eight pairs, each a condition and what it is a condition for, to be sorted by whether the
          condition is sufficient only, necessary only, both or neither. A sufficient condition
          guarantees the other; a necessary one is something the other cannot happen without.
          Checking marks each one right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: is there a case of the condition without the other, or a case of the other without the condition?"
      />
    </Figure>
  );
}
