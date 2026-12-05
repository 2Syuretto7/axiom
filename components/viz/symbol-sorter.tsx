"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "and" | "or" | "if" | "notboth";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "and", label: "P ∧ Q" },
  { key: "or", label: "P ∨ Q" },
  { key: "if", label: "P → Q" },
  { key: "notboth", label: "¬(P ∧ Q)" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "It rains, but the match is played.",
    answer: "and",
    why: "'But' asserts both parts; the contrast it suggests is lost in the symbols.",
  },
  {
    text: "The match is played unless it rains.",
    answer: "or",
    why: "It means 'if it does not rain, the match is played', which is false only when both fail, as P ∨ Q is.",
  },
  {
    text: "Either it rains or the match is played.",
    answer: "or",
    why: "Inclusive or: both may happen.",
  },
  {
    text: "If it rains, the match is played.",
    answer: "if",
    why: "The if part, it rains, is the antecedent.",
  },
  {
    text: "It rains only if the match is played.",
    answer: "if",
    why: "'P only if Q' is P → Q: rain needs the match to be played.",
  },
  {
    text: "The match is played if it rains.",
    answer: "if",
    why: "'Q if P' is P → Q: the if part is the antecedent wherever it stands.",
  },
  {
    text: "If it rains, the match is not played.",
    answer: "notboth",
    why: "P → ¬Q is false only when it rains and the match is played, exactly as ¬(P ∧ Q) is.",
  },
  {
    text: "It is not the case that it rains and the match is played.",
    answer: "notboth",
    why: "It denies the conjunction, not each part.",
  },
];

/** Sort English sentences about rain and a match by the sentence of logic each one says. */
export function SymbolSorter() {
  return (
    <Figure
      kind="symbol-sorter"
      title="English into symbols"
      description={
        <>
          Eight English sentences, with P for it rains and Q for the match is played, each to be
          sorted by the sentence of logic it says: P and Q, P or Q, if P then Q, or not both P and
          Q. Words such as but, unless and only if hide these connectives. Checking marks each one
          right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: in which case would the sentence be false? Find the connective that is false in just that case."
      />
    </Figure>
  );
}
