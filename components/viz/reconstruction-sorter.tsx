"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "premise" | "intermediate" | "main" | "aside";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "premise", label: "Premise" },
  { key: "intermediate", label: "Intermediate conclusion" },
  { key: "main", label: "Main conclusion" },
  { key: "aside", label: "Set aside" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "The council plans to cut down six of the banyan trees on Station Road to widen it.",
    answer: "aside",
    why: "It is background: it says what the argument is about, and no step relies on it.",
  },
  {
    text: "A wider road brings more cars, not shorter journeys.",
    answer: "premise",
    why: "It is offered as a reason, and nothing in the passage supports it in turn.",
  },
  {
    text: "So widening Station Road will not ease the traffic.",
    answer: "intermediate",
    why: "It follows from the claim about wider roads, and is itself a reason to keep the trees.",
  },
  {
    text: "The trees shade the only route most children walk to school.",
    answer: "premise",
    why: "It is a separate reason for keeping the trees.",
  },
  {
    text: "Who could look at those trees and not love them?",
    answer: "aside",
    why: "It is decoration: it expresses feeling and adds no reason the other premises do not.",
  },
  {
    text: "The council should keep the trees.",
    answer: "main",
    why: "Everything else in the passage is there to support it.",
  },
];

/** Sort the sentences of a passage into the parts of its reconstruction. */
export function ReconstructionSorter() {
  return (
    <Figure
      kind="reconstruction-sorter"
      title="Reconstruction sorter"
      description={
        <>
          The six sentences of a letter about cutting down trees to widen a road, each to be sorted
          as a premise, an intermediate conclusion, the main conclusion, or something set aside as
          background or decoration. Checking marks each one right or not, and says why for the right
          ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: is this sentence a reason, something a reason supports, or neither?"
      />
    </Figure>
  );
}
