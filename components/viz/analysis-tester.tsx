"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "necessity" | "sufficiency" | "none";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "necessity", label: "Fails necessity" },
  { key: "sufficiency", label: "Fails sufficiency" },
  { key: "none", label: "No counterexample" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Analysis: a bird is an animal that can fly. Case: a penguin.",
    answer: "necessity",
    why: "A penguin is a bird that cannot fly, so being able to fly is not necessary.",
  },
  {
    text: "Analysis: a bird is an animal that can fly. Case: a bat.",
    answer: "sufficiency",
    why: "A bat is an animal that flies and is not a bird, so the condition is not sufficient.",
  },
  {
    text: "Analysis: a square is a figure with four equal sides. Case: a rhombus with no right angle.",
    answer: "sufficiency",
    why: "It has four equal sides and is not a square, so the condition is not sufficient.",
  },
  {
    text: "Analysis: a square is a figure with four equal sides. Case: a square of side 3 cm.",
    answer: "none",
    why: "It is a square and has four equal sides, so the analysis gets it right.",
  },
  {
    text: "Analysis: knowledge is justified true belief. Case: a true belief about the time, from a trusted clock that has stopped.",
    answer: "sufficiency",
    why: "The belief is justified and true, yet it is luck, not knowledge.",
  },
  {
    text: "Analysis: a chair is a seat with four legs and a back, for one person. Case: an office chair on one central post.",
    answer: "necessity",
    why: "It is a chair without four legs, so having four legs is not necessary.",
  },
];

/** Test proposed analyses against cases, for necessity and for sufficiency. */
export function AnalysisTester() {
  return (
    <Figure
      kind="analysis-tester"
      title="Analysis tester"
      description={
        <>
          Six cases, each set against a proposed analysis of a concept, to be sorted three ways: a
          counterexample to necessity, which falls under the concept but fails a condition; a
          counterexample to sufficiency, which meets every condition but does not fall under the
          concept; or no counterexample. Checking marks each one right or not, and says why for the
          right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: does the case fall under the concept, and does it meet every condition?"
      />
    </Figure>
  );
}
