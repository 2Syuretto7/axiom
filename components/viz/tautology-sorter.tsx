"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "tautology" | "contradiction" | "contingent";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "tautology", label: "Tautology" },
  { key: "contradiction", label: "Contradiction" },
  { key: "contingent", label: "Contingent" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "P ∨ ¬P",
    answer: "tautology",
    why: "Whichever value P has, one part is true: the law of excluded middle.",
  },
  {
    text: "P ∧ ¬P",
    answer: "contradiction",
    why: "Its two parts can never both be true.",
  },
  {
    text: "P → Q",
    answer: "contingent",
    why: "False when P is true and Q false, and true in the other rows.",
  },
  {
    text: "(P ∧ Q) → P",
    answer: "tautology",
    why: "To be false it needs P ∧ Q true and P false, which no row allows.",
  },
  {
    text: "P ↔ ¬P",
    answer: "contradiction",
    why: "A statement and its negation never agree.",
  },
  {
    text: "(P → Q) ∨ (Q → P)",
    answer: "tautology",
    why: "If Q is true the first part is true; if Q is false the second is.",
  },
  {
    text: "(P ∨ Q) → P",
    answer: "contingent",
    why: "False when P is false and Q true, and true whenever P is true.",
  },
  {
    text: "(P → Q) ∧ (P ∧ ¬Q)",
    answer: "contradiction",
    why: "Wherever P ∧ ¬Q is true, P → Q is false.",
  },
];

/** Sort sentences of logic into tautologies, contradictions and contingent sentences. */
export function TautologySorter() {
  return (
    <Figure
      kind="tautology-sorter"
      title="Three kinds of sentence"
      description={
        <>
          Eight sentences of logic, each to be sorted by its last column: a tautology, true in every
          row; a contradiction, false in every row; or contingent, true in some rows and false in
          others. One row where a sentence is false shows it is not a tautology, and one where it is
          true shows it is not a contradiction. Checking marks each one right or not, and says why
          for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: hunt for a row that makes it true, and one that makes it false."
      />
    </Figure>
  );
}
