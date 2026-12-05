"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "ambiguous" | "vague";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "ambiguous", label: "Ambiguous" },
  { key: "vague", label: "Vague" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "I'll meet you at the bank.",
    answer: "ambiguous",
    why: "A river bank or a bank that keeps money: two separate meanings of one word.",
  },
  {
    text: "Bring a large bag on the trip.",
    answer: "vague",
    why: "One meaning, with borderline cases: is a 30-litre bag large? No fact settles it.",
  },
  {
    text: "I saw the man with the telescope.",
    answer: "ambiguous",
    why: "The sentence can be built two ways: I used the telescope, or the man had it.",
  },
  {
    text: "The hall was crowded.",
    answer: "vague",
    why: "There is no exact number of people at which a hall becomes crowded.",
  },
  {
    text: "Every pupil read a book.",
    answer: "ambiguous",
    why: "One book that all of them read, or a book each: two readings of the same words.",
  },
  {
    text: "Arun is old enough to know better.",
    answer: "vague",
    why: '"Old enough" has no sharp edge; it shades from clearly not to clearly yes.',
  },
];

/** Sort sentences by their trouble: two separate meanings, or one meaning with blurred edges. */
export function AmbiguitySorter() {
  return (
    <Figure
      kind="ambiguity-sorter"
      title="Ambiguity sorter"
      description={
        <>
          Six sentences, each to be sorted as ambiguous or vague. A sentence is ambiguous when it
          has two separate meanings, from one word or from how it is built. It is vague when it has
          one meaning with borderline cases that no further facts would settle. Checking marks each
          one right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry='Look again: ask "which meaning?" and then "where exactly is the line?" Which question has an answer?'
      />
    </Figure>
  );
}
