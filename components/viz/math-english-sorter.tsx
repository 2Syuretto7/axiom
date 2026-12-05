"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "all" | "some" | "allSome" | "someAll";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "all", label: "∀x" },
  { key: "some", label: "∃x" },
  { key: "allSome", label: "∀x ∃y" },
  { key: "someAll", label: "∃y ∀x" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "A square is never negative.",
    answer: "all",
    why: "'Never' here is not about time: every number's square is at least 0.",
  },
  {
    text: "Every whole number has a next one.",
    answer: "allSome",
    why: "For each x there is a y, namely x + 1, and it depends on x.",
  },
  {
    text: "Some prime is even.",
    answer: "some",
    why: "One witness, 2, is enough.",
  },
  {
    text: "There is a whole number that divides every whole number.",
    answer: "someAll",
    why: "One y, namely 1, chosen first, works for every x.",
  },
  {
    text: "The equation x² = 2 has a solution among the real numbers.",
    answer: "some",
    why: "'Has a solution' says there exists an x that makes it true.",
  },
  {
    text: "If n is odd, then n² is odd.",
    answer: "all",
    why: "A conditional stated as a theorem carries a hidden for all n.",
  },
  {
    text: "For every number there is a larger one.",
    answer: "allSome",
    why: "The larger number is chosen after the first, so it may depend on it.",
  },
  {
    text: "Some whole number is at most every whole number.",
    answer: "someAll",
    why: "One number, 0, is chosen first and must be at most every x.",
  },
];

/** Sort sentences of mathematical English by the quantifiers they carry, written or hidden. */
export function MathEnglishSorter() {
  return (
    <Figure
      kind="math-english-sorter"
      title="Hearing the quantifiers"
      description={
        <>
          Eight sentences of mathematical English, each to be sorted by the quantifiers it carries:
          for all, there exists, for every x there is a y, or there is a y for every x. Some
          quantifiers are written as words such as every and some; others are hidden in never, has a
          solution, or a conditional stated as a theorem. Checking marks each one right or not, and
          says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: is the claim about every case, about at least one, or about one thing chosen before or after another?"
      />
    </Figure>
  );
}
